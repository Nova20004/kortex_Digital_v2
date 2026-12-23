import { createHmac, timingSafeEqual } from "node:crypto";
import type { Lead } from "@/generated/prisma/client";
import { parseProposalSnapshot, type ProposalSnapshot } from "@/lib/pricing";
import { parseRoiSnapshot, type RoiSnapshot } from "@/lib/roi";
import { getPrisma } from "@/server/db";

const TIMEOUT_MS = 5000;
/** Écart maximal accepté entre `X-Kortex-Timestamp` et l'horloge du récepteur. */
export const SIGNATURE_TOLERANCE_SECONDS = 300;

export type WebhookTarget = { url: string; secret: string };
export type WebhookEvent = "lead.created" | "webhook.test";

export type LeadCreatedPayload = {
  event: "lead.created";
  id: string;
  type: Lead["type"];
  name: string;
  email: string;
  company: string;
  phone: string | null;
  message: string | null;
  sourcePath: string | null;
  sourceCta: string | null;
  locale: string | null;
  roiSnapshot: RoiSnapshot | null;
  currency: string | null;
  proposalSnapshot: ProposalSnapshot | null;
  createdAt: string;
};

export type DeliveryResult =
  | { ok: true; status: number }
  | { ok: false; reason: "invalid_url" | "http_error" | "timeout" | "network"; status?: number };

export function isAllowedWebhookUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol === "https:") return true;
    // HTTP toléré uniquement vers une instance n8n locale en développement.
    return (
      process.env.NODE_ENV !== "production" &&
      url.protocol === "http:" &&
      (url.hostname === "localhost" || url.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

/** Configuration admin en base en priorité, sinon variables d'environnement. Null si rien d'actif. */
async function resolveTarget(): Promise<WebhookTarget | null> {
  const config = await getPrisma().webhookConfig.findUnique({ where: { id: "default" } });
  if (config?.enabled && config.url && config.secret) {
    return { url: config.url, secret: config.secret };
  }

  const url = process.env.N8N_WEBHOOK_URL?.trim();
  const secret = process.env.N8N_WEBHOOK_SECRET?.trim();
  if (url && secret) return { url, secret };

  return null;
}

/** Signature `sha256=<hex>` de `${timestamp}.${body}` : le timestamp signé empêche le rejeu. */
export function signPayload(secret: string, timestamp: string, body: string): string {
  return `sha256=${createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex")}`;
}

/**
 * Vérification côté récepteur (référence pour n8n / Make) : signature recalculée sur le corps brut,
 * comparaison à temps constant, horodatage refusé hors de la fenêtre de tolérance.
 */
export function verifySignature(
  secret: string,
  timestamp: string,
  body: string,
  signature: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  const sent = Number(timestamp);
  if (!/^\d+$/.test(timestamp) || Math.abs(nowSeconds - sent) > SIGNATURE_TOLERANCE_SECONDS) return false;
  const expected = Buffer.from(signPayload(secret, timestamp, body));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function toLeadPayload(lead: Lead): LeadCreatedPayload {
  return {
    event: "lead.created",
    id: lead.id,
    type: lead.type,
    name: lead.name,
    email: lead.email,
    company: lead.company,
    phone: lead.phone,
    message: lead.message,
    sourcePath: lead.sourcePath,
    sourceCta: lead.sourceCta,
    locale: lead.locale,
    roiSnapshot: parseRoiSnapshot(lead.roiSnapshot),
    currency: lead.currency,
    proposalSnapshot: parseProposalSnapshot(lead.proposalSnapshot),
    createdAt: lead.createdAt.toISOString(),
  };
}

export async function deliverWebhook(target: WebhookTarget, event: WebhookEvent, payload: unknown): Promise<DeliveryResult> {
  if (!isAllowedWebhookUrl(target.url)) return { ok: false, reason: "invalid_url" };

  const body = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  try {
    const response = await fetch(target.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "KortexDigital-Webhook/1.0",
        "X-Kortex-Event": event,
        "X-Kortex-Timestamp": timestamp,
        "X-Kortex-Signature": signPayload(target.secret, timestamp, body),
      },
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    return response.ok ? { ok: true, status: response.status } : { ok: false, reason: "http_error", status: response.status };
  } catch (error) {
    const timeout = error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    return { ok: false, reason: timeout ? "timeout" : "network" };
  }
}

/** Envoi non bloquant pour le lead : toute erreur est journalisée, jamais propagée. */
export async function dispatchLeadWebhook(lead: Lead): Promise<void> {
  try {
    const target = await resolveTarget();
    if (!target) return;
    const result = await deliverWebhook(target, "lead.created", toLeadPayload(lead));
    if (!result.ok) {
      console.error("[webhook] delivery failed", { leadId: lead.id, reason: result.reason, status: result.status });
    }
  } catch (error) {
    console.error("[webhook] delivery error", {
      leadId: lead.id,
      reason: error instanceof Error ? error.name : "unknown",
    });
  }
}
