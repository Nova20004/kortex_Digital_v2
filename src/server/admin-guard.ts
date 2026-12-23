import { redirect } from "next/navigation";
import type { Role } from "@/generated/prisma/enums";
import { AuthError, getSession, hasRole, requireRole, type SessionUser } from "@/server/auth";
import type { z } from "zod";

export type ActionState = {
  status: "idle" | "success" | "error";
  message?: string;
  fields?: Record<string, string>;
};

export const idleState: ActionState = { status: "idle" };

export const FORBIDDEN_MESSAGE = "Votre rôle ne permet pas cette action.";
export const GENERIC_ERROR_MESSAGE = "L'opération a échoué. Réessayez dans un instant.";

/** Session obligatoire pour afficher une page admin ; `canEdit` indique si le rôle permet les mutations. */
export async function requireAdminPage(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return session;
}

export function canEdit(session: SessionUser): boolean {
  return hasRole(session.role, "EDITOR");
}

/**
 * Garde des Server Actions : redirige vers la connexion si la session a expiré,
 * retourne un état d'erreur si le rôle est insuffisant.
 */
export async function guardAction(minRole: Role): Promise<SessionUser | ActionState> {
  try {
    return await requireRole(minRole);
  } catch (error) {
    if (error instanceof AuthError && error.code === "UNAUTHORIZED") redirect("/admin/login");
    if (error instanceof AuthError) return { status: "error", message: FORBIDDEN_MESSAGE };
    throw error;
  }
}

export function isActionState(value: SessionUser | ActionState): value is ActionState {
  return "status" in value;
}

/** Première erreur par champ, avec le chemin complet (`value.steps.0.title`). */
export function zodFieldErrors(error: z.ZodError, prefix = ""): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = [prefix, ...issue.path.map(String)].filter(Boolean).join(".") || "_form";
    fields[key] ??= issue.message;
  }
  return fields;
}

export function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}
