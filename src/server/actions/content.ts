"use server";

import type { Prisma } from "@/generated/prisma/client";
import {
  type ActionState,
  GENERIC_ERROR_MESSAGE,
  guardAction,
  isActionState,
  zodFieldErrors,
} from "@/server/admin-guard";
import { logAudit } from "@/server/audit";
import { getPrisma } from "@/server/db";
import { refreshLanding } from "@/server/revalidate";
import { roiConfigSchema, siteContentSchema } from "@/server/schemas";

const MAX_DEPTH = 4;
const SEGMENT = /^(?:[A-Za-z][A-Za-z0-9]{0,40}|\d{1,2})$/;
const FORBIDDEN_SEGMENTS = new Set(["constructor", "prototype", "__proto__"]);

/** Reconstruit un objet imbriqué à partir de champs nommés `value.steps.0.title`. */
function readNested(formData: FormData, prefix: string): unknown {
  let root: unknown = undefined;
  for (const [name, raw] of formData.entries()) {
    if (typeof raw !== "string" || !name.startsWith(`${prefix}.`)) continue;
    const path = name.slice(prefix.length + 1).split(".");
    if (
      path.length > MAX_DEPTH ||
      !path.every((segment) => SEGMENT.test(segment) && !FORBIDDEN_SEGMENTS.has(segment))
    ) {
      continue;
    }

    if (root === undefined) root = /^\d+$/.test(path[0]) ? [] : {};
    let node = root as Record<string, unknown>;
    path.forEach((segment, index) => {
      if (index === path.length - 1) {
        node[segment] = raw;
        return;
      }
      node[segment] ??= /^\d+$/.test(path[index + 1]) ? [] : {};
      node = node[segment] as Record<string, unknown>;
    });
  }
  return root;
}

export async function updateSiteContentAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const parsed = siteContentSchema.safeParse({
    key: formData.get("key"),
    locale: formData.get("locale") ?? undefined,
    value: readNested(formData, "value"),
  });
  if (!parsed.success) {
    return { status: "error", message: "Certains champs sont à corriger.", fields: zodFieldErrors(parsed.error) };
  }

  const { key, locale, value } = parsed.data;
  try {
    await getPrisma().siteContent.upsert({
      where: { key_locale: { key, locale } },
      update: { value: value as Prisma.InputJsonValue },
      create: { key, locale, value: value as Prisma.InputJsonValue },
    });
  } catch {
    console.error("[admin] site content update failed", { key });
    return { status: "error", message: GENERIC_ERROR_MESSAGE };
  }

  await logAudit({
    actorId: session.id,
    action: "siteContent.update",
    entityType: "siteContent",
    entityId: key,
    metadata: { locale },
  });
  refreshLanding(["site-content"]);
  return { status: "success", message: "Section enregistrée et page publique mise à jour." };
}

export async function updateRoiConfigAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const fieldNames = [
    "coefficient",
    "weeksPerYear",
    "minCollaborators",
    "maxCollaborators",
    "minHoursPerWeek",
    "maxHoursPerWeek",
    "defaultCollaborators",
    "defaultHoursPerWeek",
  ] as const;
  const input = Object.fromEntries(fieldNames.map((name) => [name, String(formData.get(name) ?? "").replace(",", ".")]));

  const parsed = roiConfigSchema.safeParse(input);
  if (!parsed.success) {
    return { status: "error", message: "Certains paramètres sont à corriger.", fields: zodFieldErrors(parsed.error) };
  }

  try {
    await getPrisma().roiConfig.upsert({
      where: { id: "default" },
      update: parsed.data,
      create: { id: "default", ...parsed.data },
    });
  } catch {
    console.error("[admin] roi config update failed");
    return { status: "error", message: GENERIC_ERROR_MESSAGE };
  }

  await logAudit({
    actorId: session.id,
    action: "roiConfig.update",
    entityType: "roiConfig",
    entityId: "default",
    metadata: parsed.data,
  });
  refreshLanding(["roi-config"]);
  return { status: "success", message: "Paramètres du simulateur enregistrés." };
}

export async function revalidateSiteAction(): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  refreshLanding(["site-content", "roi-config", "projects"]);
  await logAudit({ actorId: session.id, action: "site.revalidate", entityType: "site" });
  return { status: "success", message: "Pages publiques (FR et EN) et sitemap.xml régénérés." };
}
