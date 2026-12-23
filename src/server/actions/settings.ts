"use server";

import { revalidatePath } from "next/cache";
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
import { hashPassword } from "@/server/password";
import {
  recordIdSchema,
  userCreateSchema,
  userPasswordSchema,
  userUpdateSchema,
  webhookConfigSchema,
} from "@/server/schemas";
import { deliverWebhook } from "@/server/webhook";

const SETTINGS_PATH = "/admin/settings";
const INVALID_FIELDS = "Certains champs sont à corriger.";

function hostOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Webhook n8n / Make
// ---------------------------------------------------------------------------

export async function updateWebhookSettingsAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("ADMIN");
  if (isActionState(session)) return session;

  const parsed = webhookConfigSchema.safeParse({
    url: formData.get("url") ?? "",
    secret: formData.get("secret") ?? "",
    enabled: formData.get("enabled") === "on",
  });
  if (!parsed.success) return { status: "error", message: INVALID_FIELDS, fields: zodFieldErrors(parsed.error) };

  const prisma = getPrisma();
  const existing = await prisma.webhookConfig.findUnique({ where: { id: "default" } });
  const { url, secret, enabled } = parsed.data;
  const nextSecret = secret || existing?.secret || null;

  if (enabled && !url) {
    return { status: "error", message: INVALID_FIELDS, fields: { url: "Une URL https est requise pour activer le webhook." } };
  }
  if (enabled && !nextSecret) {
    return { status: "error", message: INVALID_FIELDS, fields: { secret: "Un secret est requis pour activer le webhook." } };
  }

  try {
    await prisma.webhookConfig.upsert({
      where: { id: "default" },
      update: { url: url || null, secret: nextSecret, enabled },
      create: { id: "default", url: url || null, secret: nextSecret, enabled },
    });
    await logAudit(
      {
        actorId: session.id,
        action: "webhook.update",
        entityType: "webhook",
        entityId: "default",
        metadata: { host: hostOf(url), enabled, rotated: Boolean(secret) },
      },
      { strict: true },
    );
  } catch {
    console.error("[admin] webhook settings save failed");
    return { status: "error", message: GENERIC_ERROR_MESSAGE };
  }

  revalidatePath(SETTINGS_PATH);
  return { status: "success", message: secret ? "Webhook enregistré, nouveau secret actif." : "Webhook enregistré." };
}

export async function testWebhookAction(): Promise<ActionState> {
  const session = await guardAction("ADMIN");
  if (isActionState(session)) return session;

  const config = await getPrisma().webhookConfig.findUnique({ where: { id: "default" } });
  if (!config?.url || !config.secret) {
    return { status: "error", message: "Enregistrez d'abord une URL et un secret." };
  }

  const result = await deliverWebhook({ url: config.url, secret: config.secret }, "webhook.test", {
    event: "webhook.test",
    sentAt: new Date().toISOString(),
  });
  await logAudit({
    actorId: session.id,
    action: "webhook.test",
    entityType: "webhook",
    entityId: "default",
    metadata: { host: hostOf(config.url), ok: result.ok, status: result.status ?? null, reason: result.ok ? null : result.reason },
  });

  revalidatePath(SETTINGS_PATH);
  if (result.ok) return { status: "success", message: `Événement de test reçu (HTTP ${result.status}).` };
  const reasons = {
    invalid_url: "URL refusée : https obligatoire.",
    http_error: `Le récepteur a répondu HTTP ${result.status ?? "inconnu"}.`,
    timeout: "Aucune réponse du récepteur en 5 secondes.",
    network: "Récepteur injoignable.",
  } as const;
  return { status: "error", message: `Échec du test : ${reasons[result.reason]}` };
}

// ---------------------------------------------------------------------------
// Utilisateurs et rôles
// ---------------------------------------------------------------------------

async function otherAdminsCount(excludeId: string): Promise<number> {
  return getPrisma().user.count({ where: { role: "ADMIN", id: { not: excludeId } } });
}

export async function createUserAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("ADMIN");
  if (isActionState(session)) return session;

  const parsed = userCreateSchema.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    role: formData.get("role") ?? "",
    password: formData.get("password") ?? "",
  });
  if (!parsed.success) return { status: "error", message: INVALID_FIELDS, fields: zodFieldErrors(parsed.error) };

  const { password, ...data } = parsed.data;
  try {
    const user = await getPrisma().user.create({ data: { ...data, passwordHash: await hashPassword(password) } });
    await logAudit({ actorId: session.id, action: "user.create", entityType: "user", entityId: user.id, metadata: { role: user.role } });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { status: "error", message: INVALID_FIELDS, fields: { email: "Un compte existe déjà avec cet email." } };
    }
    console.error("[admin] user create failed");
    return { status: "error", message: GENERIC_ERROR_MESSAGE };
  }

  revalidatePath(SETTINGS_PATH);
  return { status: "success", message: "Compte créé. Transmettez le mot de passe par un canal sûr." };
}

export async function updateUserAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("ADMIN");
  if (isActionState(session)) return session;

  const parsed = userUpdateSchema.safeParse({
    id: formData.get("id") ?? "",
    name: formData.get("name") ?? "",
    role: formData.get("role") ?? "",
  });
  if (!parsed.success) return { status: "error", message: INVALID_FIELDS, fields: zodFieldErrors(parsed.error) };

  const prisma = getPrisma();
  const { id, name, role } = parsed.data;
  const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!user) return { status: "error", message: "Utilisateur introuvable." };

  const roleChanged = user.role !== role;
  if (roleChanged && id === session.id) {
    return { status: "error", message: "Vous ne pouvez pas modifier votre propre rôle." };
  }
  if (roleChanged && user.role === "ADMIN" && (await otherAdminsCount(id)) === 0) {
    return { status: "error", message: "Il doit rester au moins un administrateur." };
  }

  // Un changement de rôle invalide les sessions ouvertes de la personne concernée.
  await prisma.user.update({
    where: { id },
    data: { name, role, ...(roleChanged ? { sessionVersion: { increment: 1 } } : {}) },
  });
  await logAudit({
    actorId: session.id,
    action: "user.update",
    entityType: "user",
    entityId: id,
    metadata: roleChanged ? { from: user.role, to: role } : { name: "modifié" },
  });

  revalidatePath(SETTINGS_PATH);
  return { status: "success", message: roleChanged ? "Rôle mis à jour, sessions de l'utilisateur fermées." : "Utilisateur mis à jour." };
}

export async function resetUserPasswordAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("ADMIN");
  if (isActionState(session)) return session;

  const parsed = userPasswordSchema.safeParse({ id: formData.get("id") ?? "", password: formData.get("password") ?? "" });
  if (!parsed.success) return { status: "error", message: INVALID_FIELDS, fields: zodFieldErrors(parsed.error) };

  try {
    await getPrisma().user.update({
      where: { id: parsed.data.id },
      data: { passwordHash: await hashPassword(parsed.data.password), sessionVersion: { increment: 1 } },
    });
  } catch {
    return { status: "error", message: "Utilisateur introuvable." };
  }
  await logAudit({ actorId: session.id, action: "user.password_reset", entityType: "user", entityId: parsed.data.id });

  revalidatePath(SETTINGS_PATH);
  return { status: "success", message: "Mot de passe remplacé, sessions de l'utilisateur fermées." };
}

export async function deleteUserAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const session = await guardAction("ADMIN");
  if (isActionState(session)) return session;

  const id = recordIdSchema.safeParse(formData.get("id"));
  if (!id.success) return { status: "error", message: "Utilisateur introuvable." };
  if (id.data === session.id) return { status: "error", message: "Vous ne pouvez pas supprimer votre propre compte." };

  const prisma = getPrisma();
  const user = await prisma.user.findUnique({ where: { id: id.data }, select: { role: true } });
  if (!user) return { status: "error", message: "Utilisateur introuvable." };
  if (user.role === "ADMIN" && (await otherAdminsCount(id.data)) === 0) {
    return { status: "error", message: "Il doit rester au moins un administrateur." };
  }

  await prisma.user.delete({ where: { id: id.data } });
  await logAudit({ actorId: session.id, action: "user.delete", entityType: "user", entityId: id.data, metadata: { role: user.role } });

  revalidatePath(SETTINGS_PATH);
  return { status: "success", message: "Compte supprimé." };
}
