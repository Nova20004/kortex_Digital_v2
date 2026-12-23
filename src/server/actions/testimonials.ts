"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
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
import { recordIdSchema, testimonialUpsertSchema } from "@/server/schemas";

const NOT_FOUND = "Retour client introuvable.";

export async function saveTestimonialAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const rawId = formData.get("id");
  const id = rawId ? recordIdSchema.safeParse(rawId) : null;
  if (id && !id.success) return { status: "error", message: NOT_FOUND };

  const parsed = testimonialUpsertSchema.safeParse({
    author: formData.get("author") ?? "",
    role: String(formData.get("role") ?? ""),
    company: formData.get("company") ?? "",
    quote: formData.get("quote") ?? "",
    satisfaction: formData.get("satisfaction") ?? "",
    category: formData.get("category") ?? "",
    status: formData.get("status") ?? "",
    sortOrder: formData.get("sortOrder") ?? "",
    translations: {
      en: {
        quote: String(formData.get("en.quote") ?? ""),
        role: String(formData.get("en.role") ?? ""),
        company: String(formData.get("en.company") ?? ""),
      },
    },
  });
  if (!parsed.success) {
    return { status: "error", message: "Certains champs sont à corriger.", fields: zodFieldErrors(parsed.error) };
  }

  const { translations, role, ...fields } = parsed.data;
  const en = translations?.en;
  const hasEnglish = Boolean(en && (en.quote || en.role || en.company));
  const data = {
    ...fields,
    role: role ?? null,
    translations: hasEnglish ? ({ en } as Prisma.InputJsonValue) : Prisma.DbNull,
  };

  const prisma = getPrisma();
  let testimonialId: string;
  try {
    if (id?.success) {
      const existing = await prisma.testimonial.findUnique({ where: { id: id.data }, select: { publishedAt: true } });
      if (!existing) return { status: "error", message: NOT_FOUND };
      const updated = await prisma.testimonial.update({
        where: { id: id.data },
        data: {
          ...data,
          publishedAt: data.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : existing.publishedAt,
        },
      });
      testimonialId = updated.id;
    } else {
      const created = await prisma.testimonial.create({
        data: { ...data, publishedAt: data.status === "PUBLISHED" ? new Date() : null },
      });
      testimonialId = created.id;
    }
  } catch {
    console.error("[admin] testimonial save failed");
    return { status: "error", message: GENERIC_ERROR_MESSAGE };
  }

  await logAudit({
    actorId: session.id,
    action: id?.success ? "testimonial.update" : "testimonial.create",
    entityType: "testimonial",
    entityId: testimonialId,
    metadata: { status: data.status, category: data.category, satisfaction: data.satisfaction, english: hasEnglish },
  });
  refreshLanding(["testimonials"]);

  if (!id?.success) redirect(`/admin/testimonials/${testimonialId}?created=1`);
  return { status: "success", message: "Retour client enregistré." };
}

export async function toggleTestimonialStatusAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { status: "error", message: NOT_FOUND };

  const prisma = getPrisma();
  const testimonial = await prisma.testimonial.findUnique({
    where: { id: id.data },
    select: { status: true, publishedAt: true },
  });
  if (!testimonial) return { status: "error", message: NOT_FOUND };

  const publish = testimonial.status === "DRAFT";
  await prisma.testimonial.update({
    where: { id: id.data },
    data: {
      status: publish ? "PUBLISHED" : "DRAFT",
      publishedAt: publish ? (testimonial.publishedAt ?? new Date()) : testimonial.publishedAt,
    },
  });
  await logAudit({
    actorId: session.id,
    action: publish ? "testimonial.publish" : "testimonial.unpublish",
    entityType: "testimonial",
    entityId: id.data,
  });
  refreshLanding(["testimonials"]);
  return { status: "success", message: publish ? "Retour client publié." : "Retour client repassé en brouillon." };
}

export async function moveTestimonialAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  const direction = formData.get("direction");
  if (!id.success || (direction !== "up" && direction !== "down")) {
    return { status: "error", message: "Déplacement invalide." };
  }

  const prisma = getPrisma();
  const ordered = await prisma.testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, sortOrder: true },
  });
  const index = ordered.findIndex((testimonial) => testimonial.id === id.data);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= ordered.length) return { status: "idle" };

  [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
  await prisma.$transaction(
    ordered
      .map((testimonial, position) => ({ ...testimonial, next: position + 1 }))
      .filter((testimonial) => testimonial.sortOrder !== testimonial.next)
      .map((testimonial) =>
        prisma.testimonial.update({ where: { id: testimonial.id }, data: { sortOrder: testimonial.next } }),
      ),
  );

  await logAudit({
    actorId: session.id,
    action: "testimonial.reorder",
    entityType: "testimonial",
    entityId: id.data,
    metadata: { direction },
  });
  refreshLanding(["testimonials"]);
  return { status: "success" };
}

export async function deleteTestimonialAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { status: "error", message: NOT_FOUND };

  try {
    const deleted = await getPrisma().testimonial.delete({ where: { id: id.data }, select: { author: true } });
    await logAudit({
      actorId: session.id,
      action: "testimonial.delete",
      entityType: "testimonial",
      entityId: id.data,
      metadata: { author: deleted.author },
    });
  } catch {
    return { status: "error", message: "Retour client introuvable ou déjà supprimé." };
  }
  refreshLanding(["testimonials"]);
  if (formData.get("redirect") === "list") redirect("/admin/testimonials");
  return { status: "success", message: "Retour client supprimé." };
}
