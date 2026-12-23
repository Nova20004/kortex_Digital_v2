"use server";

import { access } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { isAllowedRemoteImage } from "@/lib/remote-images";
import {
  type ActionState,
  GENERIC_ERROR_MESSAGE,
  guardAction,
  isActionState,
  isUniqueViolation,
  zodFieldErrors,
} from "@/server/admin-guard";
import { logAudit } from "@/server/audit";
import { getPrisma } from "@/server/db";
import { refreshLanding } from "@/server/revalidate";
import { projectUpsertSchema, recordIdSchema } from "@/server/schemas";

const MAX_METRICS = 4;

function readMetrics(formData: FormData, prefix = "metrics") {
  const metrics: { label: string; value: string }[] = [];
  for (let index = 0; index < MAX_METRICS; index += 1) {
    const label = String(formData.get(`${prefix}.${index}.label`) ?? "").trim();
    const value = String(formData.get(`${prefix}.${index}.value`) ?? "").trim();
    if (label || value) metrics.push({ label, value });
  }
  return metrics;
}

/** Une image locale doit exister dans `public/`, une image distante doit viser un domaine autorisé. */
async function coverImageError(coverImage: string | undefined): Promise<string | null> {
  if (!coverImage) return null;
  if (coverImage.startsWith("https://")) {
    return isAllowedRemoteImage(coverImage)
      ? null
      : "Domaine non autorisé : ajoutez-le à IMAGE_REMOTE_HOSTS (https, sans port ni paramètres).";
  }
  const publicDir = path.join(process.cwd(), "public");
  let decoded: string;
  try {
    decoded = decodeURIComponent(coverImage);
  } catch {
    return "Chemin d'image invalide.";
  }
  const resolved = path.resolve(publicDir, `.${decoded}`);
  if (!resolved.startsWith(`${publicDir}${path.sep}`)) return "Chemin d'image invalide.";
  try {
    await access(resolved);
    return null;
  } catch {
    return "Fichier introuvable dans public/.";
  }
}

export async function saveProjectAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const rawId = formData.get("id");
  const id = rawId ? recordIdSchema.safeParse(rawId) : null;
  if (id && !id.success) return { status: "error", message: "Projet introuvable." };

  const parsed = projectUpsertSchema.safeParse({
    title: formData.get("title") ?? "",
    slug: formData.get("slug") ?? "",
    excerpt: formData.get("excerpt") ?? "",
    content: formData.get("content") ?? "",
    category: formData.get("category") ?? "",
    status: formData.get("status") ?? "",
    sortOrder: formData.get("sortOrder") ?? "",
    coverImage: formData.get("coverImage") ?? "",
    metrics: readMetrics(formData),
    translations: {
      en: {
        title: String(formData.get("en.title") ?? ""),
        excerpt: String(formData.get("en.excerpt") ?? ""),
        metrics: readMetrics(formData, "en.metrics"),
      },
    },
  });
  if (!parsed.success) {
    return { status: "error", message: "Certains champs sont à corriger.", fields: zodFieldErrors(parsed.error) };
  }

  const imageError = await coverImageError(parsed.data.coverImage);
  if (imageError) {
    return { status: "error", message: "Certains champs sont à corriger.", fields: { coverImage: imageError } };
  }

  const { coverImage, translations: rawTranslations, ...fields } = parsed.data;
  const en = rawTranslations?.en;
  const hasEnglish = Boolean(en && (en.title || en.excerpt || (en.metrics && en.metrics.length > 0)));
  const data = {
    ...fields,
    translations: hasEnglish
      ? ({ en: { title: en?.title, excerpt: en?.excerpt, metrics: en?.metrics?.length ? en.metrics : undefined } } as Prisma.InputJsonValue)
      : Prisma.DbNull,
  };
  const prisma = getPrisma();
  let projectId: string;
  try {
    if (id?.success) {
      const existing = await prisma.project.findUnique({ where: { id: id.data }, select: { publishedAt: true } });
      if (!existing) return { status: "error", message: "Projet introuvable." };
      const updated = await prisma.project.update({
        where: { id: id.data },
        data: {
          ...data,
          coverImage: coverImage ?? null,
          publishedAt: data.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
        },
      });
      projectId = updated.id;
    } else {
      const created = await prisma.project.create({
        data: {
          ...data,
          coverImage: coverImage ?? null,
          publishedAt: data.status === "PUBLISHED" ? new Date() : null,
          authorId: session.id,
        },
      });
      projectId = created.id;
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", message: "Certains champs sont à corriger.", fields: { slug: "Ce slug est déjà utilisé." } };
    }
    console.error("[admin] project save failed");
    return { status: "error", message: GENERIC_ERROR_MESSAGE };
  }

  await logAudit({
    actorId: session.id,
    action: id?.success ? "project.update" : "project.create",
    entityType: "project",
    entityId: projectId,
    metadata: { slug: data.slug, status: data.status, category: data.category },
  });
  refreshLanding(["projects"]);

  if (!id?.success) redirect(`/admin/projects/${projectId}?created=1`);
  return { status: "success", message: "Projet enregistré." };
}

export async function toggleProjectStatusAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { status: "error", message: "Projet introuvable." };

  const prisma = getPrisma();
  const project = await prisma.project.findUnique({ where: { id: id.data }, select: { status: true, publishedAt: true } });
  if (!project) return { status: "error", message: "Projet introuvable." };

  const publish = project.status === "DRAFT";
  await prisma.project.update({
    where: { id: id.data },
    data: { status: publish ? "PUBLISHED" : "DRAFT", publishedAt: publish ? (project.publishedAt ?? new Date()) : project.publishedAt },
  });
  await logAudit({
    actorId: session.id,
    action: publish ? "project.publish" : "project.unpublish",
    entityType: "project",
    entityId: id.data,
  });
  refreshLanding(["projects"]);
  return { status: "success", message: publish ? "Projet publié." : "Projet repassé en brouillon." };
}

export async function moveProjectAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  const direction = formData.get("direction");
  if (!id.success || (direction !== "up" && direction !== "down")) {
    return { status: "error", message: "Déplacement invalide." };
  }

  const prisma = getPrisma();
  const ordered = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, sortOrder: true },
  });
  const index = ordered.findIndex((project) => project.id === id.data);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ordered.length) return { status: "idle" };

  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  await prisma.$transaction(
    ordered
      .map((project, position) => ({ ...project, next: position + 1 }))
      .filter((project) => project.sortOrder !== project.next)
      .map((project) => prisma.project.update({ where: { id: project.id }, data: { sortOrder: project.next } })),
  );

  await logAudit({ actorId: session.id, action: "project.reorder", entityType: "project", entityId: id.data, metadata: { direction } });
  refreshLanding(["projects"]);
  return { status: "success" };
}

export async function deleteProjectAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { status: "error", message: "Projet introuvable." };

  try {
    const deleted = await getPrisma().project.delete({ where: { id: id.data }, select: { slug: true } });
    await logAudit({ actorId: session.id, action: "project.delete", entityType: "project", entityId: id.data, metadata: { slug: deleted.slug } });
  } catch {
    return { status: "error", message: "Projet introuvable ou déjà supprimé." };
  }
  refreshLanding(["projects"]);
  if (formData.get("redirect") === "list") redirect("/admin/projects");
  return { status: "success", message: "Projet supprimé." };
}
