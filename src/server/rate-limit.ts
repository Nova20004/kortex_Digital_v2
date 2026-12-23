import { createHash } from "node:crypto";

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

type RateLimitOptions = {
  /** Espace de noms de la règle, par exemple "leads" ou "login". */
  scope: string;
  limit: number;
  windowSeconds: number;
};

type Bucket = { count: number; resetAt: number };

const memoryBuckets = new Map<string, Bucket>();
const MAX_MEMORY_BUCKETS = 10_000;

function memoryHit(key: string, windowSeconds: number): { count: number; resetAt: number } {
  const now = Date.now();
  const existing = memoryBuckets.get(key);
  if (existing && existing.resetAt > now) {
    existing.count += 1;
    return existing;
  }

  if (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
    for (const [bucketKey, bucket] of memoryBuckets) {
      if (bucket.resetAt <= now) memoryBuckets.delete(bucketKey);
    }
    if (memoryBuckets.size >= MAX_MEMORY_BUCKETS) {
      const oldest = memoryBuckets.keys().next().value;
      if (oldest !== undefined) memoryBuckets.delete(oldest);
    }
  }

  const bucket = { count: 1, resetAt: now + windowSeconds * 1000 };
  memoryBuckets.set(key, bucket);
  return bucket;
}

async function upstashHit(
  key: string,
  windowSeconds: number,
  url: string,
  token: string,
): Promise<{ count: number; resetAt: number }> {
  const response = await fetch(`${url.replace(/\/+$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, String(windowSeconds), "NX"],
      ["PTTL", key],
    ]),
    signal: AbortSignal.timeout(1500),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Upstash responded ${response.status}`);

  const [incr, , pttl] = (await response.json()) as { result?: number; error?: string }[];
  if (typeof incr?.result !== "number") throw new Error("Unexpected Upstash response");
  const ttl = typeof pttl?.result === "number" && pttl.result > 0 ? pttl.result : windowSeconds * 1000;
  return { count: incr.result, resetAt: Date.now() + ttl };
}

/** Fenêtre fixe par identifiant. Upstash en production si configuré, sinon mémoire du processus. */
export async function rateLimit(identifier: string, options: RateLimitOptions): Promise<RateLimitResult> {
  const key = `rl:${options.scope}:${hashIdentifier(identifier)}`;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  let hit: { count: number; resetAt: number };
  if (url && token) {
    try {
      hit = await upstashHit(key, options.windowSeconds, url, token);
    } catch {
      console.error("[rate-limit] Upstash unavailable, falling back to memory", { scope: options.scope });
      hit = memoryHit(key, options.windowSeconds);
    }
  } else {
    hit = memoryHit(key, options.windowSeconds);
  }

  return {
    allowed: hit.count <= options.limit,
    remaining: Math.max(0, options.limit - hit.count),
    retryAfterSeconds: Math.max(1, Math.ceil((hit.resetAt - Date.now()) / 1000)),
  };
}

function hashIdentifier(identifier: string): string {
  return createHash("sha256").update(identifier).digest("hex").slice(0, 32);
}

/**
 * IP cliente. `x-forwarded-for` n'est fiable que derrière un proxy de confiance
 * (Vercel, Nginx, Cloudflare) qui réécrit l'en-tête.
 */
export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
