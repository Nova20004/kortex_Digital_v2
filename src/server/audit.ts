import type { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/server/db";

export type AuditEntity =
  | "auth"
  | "lead"
  | "project"
  | "testimonial"
  | "siteContent"
  | "roiConfig"
  | "site"
  | "webhook"
  | "user";

export type AuditAction =
  | "auth.login"
  | "auth.login_failed"
  | "auth.logout"
  | "lead.update"
  | "lead.export"
  | "project.create"
  | "project.update"
  | "project.delete"
  | "project.publish"
  | "project.unpublish"
  | "project.reorder"
  | "testimonial.create"
  | "testimonial.update"
  | "testimonial.delete"
  | "testimonial.publish"
  | "testimonial.unpublish"
  | "testimonial.reorder"
  | "siteContent.update"
  | "roiConfig.update"
  | "site.revalidate"
  | "webhook.update"
  | "webhook.test"
  | "user.create"
  | "user.update"
  | "user.password_reset"
  | "user.delete";

export type AuditInput = {
  actorId: string | null;
  action: AuditAction;
  entityType: AuditEntity;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
};

const SENSITIVE_KEY = /pass(word)?|secret|token|hash|authorization|cookie/i;
const MAX_DEPTH = 4;

export function redact(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH) return "[truncated]";
  if (Array.isArray(value)) return value.slice(0, 50).map((item) => redact(item, depth + 1));
  if (value && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      output[key] = SENSITIVE_KEY.test(key) ? "[redacted]" : redact(entry, depth + 1);
    }
    return output;
  }
  if (typeof value === "string" && value.length > 1000) return `${value.slice(0, 1000)}[truncated]`;
  return value;
}

/**
 * Journalise une action admin. Par défaut un échec d'écriture est consigné sans bloquer l'action ;
 * `strict: true` le propage (réservé aux actions sur les paramètres sensibles).
 */
export async function logAudit(input: AuditInput, options: { strict?: boolean } = {}): Promise<void> {
  try {
    await getPrisma().auditLog.create({
      data: {
        actorId: input.actorId,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        metadata: input.metadata ? (redact(input.metadata) as Prisma.InputJsonValue) : undefined,
      },
    });
  } catch (error) {
    console.error("[audit] write failed", { action: input.action, entityType: input.entityType });
    if (options.strict) throw error;
  }
}
