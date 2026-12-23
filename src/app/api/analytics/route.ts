import type { NextRequest } from "next/server";
import { parsePublicPath, publicUrls } from "@/i18n/config";
import { CONSENT_COOKIE, hasAnalyticsConsent } from "@/server/consent";
import { getPrisma } from "@/server/db";
import { getClientIp, rateLimit } from "@/server/rate-limit";
import { analyticsEventSchema } from "@/server/schemas";

const MAX_BODY_BYTES = 1_000;
const RATE_LIMIT = { scope: "analytics", limit: 120, windowSeconds: 10 * 60 };
const TRACKED_PATHS = new Set(publicUrls);

/**
 * Mesure d'audience minimale : uniquement avec le consentement "Mesure d'audience" (cookie revérifié ici),
 * sans IP ni identifiant personnel. Réponse 204 dans tous les cas non fautifs pour ne rien bloquer côté client.
 */
function noContent() {
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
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
  if (!isSameOrigin(request)) return new Response(null, { status: 403 });
  if (!hasAnalyticsConsent(request.cookies.get(CONSENT_COOKIE)?.value)) return noContent();

  const limit = await rateLimit(getClientIp(request.headers), RATE_LIMIT);
  if (!limit.allowed) {
    return new Response(null, { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return new Response(null, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success || !TRACKED_PATHS.has(parsed.data.path)) return new Response(null, { status: 400 });

  const { type, path, sessionId, projectId } = parsed.data;
  try {
    const prisma = getPrisma();
    if (projectId) {
      const project = await prisma.project.findFirst({ where: { id: projectId, status: "PUBLISHED" }, select: { id: true } });
      if (!project) return new Response(null, { status: 400 });
    }
    await prisma.analyticsEvent.create({
      data: { type, path, sessionId, entityId: projectId ?? null, locale: parsePublicPath(path).locale },
    });
  } catch {
    console.error("[api/analytics] persistence failed");
  }
  return noContent();
}
