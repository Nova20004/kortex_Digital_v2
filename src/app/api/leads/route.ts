import { randomUUID } from "node:crypto";
import { after, type NextRequest } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { DEFAULT_CURRENCY } from "@/lib/currency";
import { buildProposalSnapshot } from "@/lib/pricing";
import { buildRoiSnapshot } from "@/lib/roi";
import { getPrisma } from "@/server/db";
import { toRoiSettings } from "@/server/landing";
import { getClientIp, rateLimit } from "@/server/rate-limit";
import { type ApiError, leadCreateSchema, validationError } from "@/server/schemas";
import { dispatchLeadWebhook } from "@/server/webhook";

const MAX_BODY_BYTES = 10_000;
const RATE_LIMIT = { scope: "leads", limit: 5, windowSeconds: 15 * 60 };

const NO_STORE = { "Cache-Control": "no-store" };

function json(body: { id: string } | ApiError | { error: string }, status: number, headers: HeadersInit = {}) {
  return Response.json(body, { status, headers: { ...NO_STORE, ...headers } });
}

function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return json({ error: "FORBIDDEN" }, 403);
  }
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ error: "UNSUPPORTED_MEDIA_TYPE" }, 415);
  }

  const limit = await rateLimit(getClientIp(request.headers), RATE_LIMIT);
  if (!limit.allowed) {
    return json({ error: "RATE_LIMITED" }, 429, { "Retry-After": String(limit.retryAfterSeconds) });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return json({ error: "PAYLOAD_TOO_LARGE" }, 413);
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: "VALIDATION_ERROR", fields: { _form: ["JSON invalide"] } }, 400);
  }

  // Champ piège rempli : réponse identique à un succès pour ne pas renseigner le robot.
  if (body && typeof body === "object" && typeof (body as { website?: unknown }).website === "string") {
    if ((body as { website: string }).website.length > 0) {
      return json({ id: randomUUID() }, 201);
    }
  }

  const parsed = leadCreateSchema.safeParse(body);
  if (!parsed.success) {
    return json(validationError(parsed.error), 400);
  }

  const data = parsed.data;

  try {
    const prisma = getPrisma();
    const roiSnapshot = data.roi
      ? buildRoiSnapshot(data.roi, toRoiSettings(await prisma.roiConfig.findUnique({ where: { id: "default" } })))
      : null;
    const currency = data.currency ?? (data.proposal ? DEFAULT_CURRENCY : null);
    const proposalSnapshot =
      data.proposal && currency ? buildProposalSnapshot({ ...data.proposal, currency }) : null;
    const lead = await prisma.lead.create({
      data: {
        name: data.name,
        email: data.email,
        company: data.company,
        phone: data.phone ?? null,
        message: data.message ?? null,
        type: data.type,
        consentAt: new Date(),
        sourcePath: data.sourcePath ?? null,
        sourceCta: data.sourceCta ?? null,
        locale: data.locale ?? null,
        roiSnapshot: roiSnapshot ? (roiSnapshot as Prisma.InputJsonValue) : Prisma.DbNull,
        currency,
        proposalSnapshot: proposalSnapshot ? (proposalSnapshot as Prisma.InputJsonValue) : Prisma.DbNull,
      },
    });

    after(() => dispatchLeadWebhook(lead));

    return json({ id: lead.id }, 201);
  } catch (error) {
    console.error("[api/leads] persistence failed", { reason: error instanceof Error ? error.name : "unknown" });
    return json({ error: "INTERNAL_ERROR" }, 500);
  }
}
