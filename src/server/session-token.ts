import { jwtVerify, SignJWT } from "jose";
import type { Role } from "@/generated/prisma/enums";

export const SESSION_DURATION_SECONDS = 8 * 60 * 60;
const JWT_ISSUER = "kortex-digital";
const JWT_AUDIENCE = "kortex-admin";
const isProduction = process.env.NODE_ENV === "production";

// Le préfixe __Host- impose Secure et path=/ : inutilisable en HTTP local.
export const SESSION_COOKIE = isProduction ? "__Host-kortex_session" : "kortex_session";

// La suppression doit reprendre ces attributs : sans Secure, le navigateur ignore un Set-Cookie __Host-.
export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
} as const;

export const EXPIRED_SESSION_COOKIE_OPTIONS = { ...SESSION_COOKIE_OPTIONS, maxAge: 0 } as const;

export type SessionClaims = {
  sub: string;
  role: Role;
  sv: number;
};

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET is missing or shorter than 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(claims: SessionClaims): Promise<string> {
  return new SignJWT({ role: claims.role, sv: claims.sv })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(claims.sub)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecretKey());
}

/** Vérifie uniquement la signature et l'expiration, sans accès base (utilisable dans `src/proxy.ts`). */
export async function verifySessionToken(token: string): Promise<SessionClaims | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      algorithms: ["HS256"],
    });
    const role = payload.role;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.sv !== "number" ||
      (role !== "ADMIN" && role !== "EDITOR" && role !== "VIEWER")
    ) {
      return null;
    }
    return { sub: payload.sub, role, sv: payload.sv };
  } catch {
    return null;
  }
}
