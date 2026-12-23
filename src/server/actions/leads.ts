"use server";

import { revalidatePath } from "next/cache";
import {
  type ActionState,
  GENERIC_ERROR_MESSAGE,
  guardAction,
  isActionState,
  zodFieldErrors,
} from "@/server/admin-guard";
import { logAudit } from "@/server/audit";
import { getPrisma } from "@/server/db";
import { leadUpdateSchema, recordIdSchema } from "@/server/schemas";

export async function updateLeadAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("EDITOR");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { status: "error", message: "Lead introuvable." };

  const parsed = leadUpdateSchema.safeParse({
    status: formData.get("status") ?? undefined,
    internalNotes: String(formData.get("internalNotes") ?? ""),
  });
  if (!parsed.success) {
    return { status: "error", message: "Certains champs sont à corriger.", fields: zodFieldErrors(parsed.error) };
  }

  const prisma = getPrisma();
  try {
    const previous = await prisma.lead.findUnique({ where: { id: id.data }, select: { status: true } });
    if (!previous) return { status: "error", message: "Lead introuvable." };
    await prisma.lead.update({
      where: { id: id.data },
      data: { status: parsed.data.status, internalNotes: parsed.data.internalNotes || null },
    });
    await logAudit({
      actorId: session.id,
      action: "lead.update",
      entityType: "lead",
      entityId: id.data,
      metadata: {
        from: previous.status,
        to: parsed.data.status ?? previous.status,
        notesLength: parsed.data.internalNotes?.length ?? 0,
      },
    });
  } catch {
    console.error("[admin] lead update failed");
    return { status: "error", message: GENERIC_ERROR_MESSAGE };
  }

  revalidatePath("/admin/leads");
  revalidatePath(`/admin/leads/${id.data}`);
  revalidatePath("/admin");
  return { status: "success", message: "Lead mis à jour." };
}
