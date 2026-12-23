import { cookies } from "next/headers";
import { cache } from "react";
import type { Role } from "@/generated/prisma/enums";
import { hasRole } from "@/lib/rbac";
import { getPrisma } from "@/server/db";
import { burnPasswordCheck, verifyPassword } from "@/server/password";
import {
  EXPIRED_SESSION_COOKIE_OPTIONS,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
  SESSION_DURATION_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "@/server/session-token";

export { SESSION_COOKIE, signSessionToken, verifySessionToken, hasRole };

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export class AuthError extends Error {
  constructor(
    public readonly code: "UNAUTHORIZED" | "FORBIDDEN",
    message = code === "UNAUTHORIZED" ? "Authentification requise" : "Droits insuffisants",
  ) {
    super(message);
    this.name = "AuthError";
  }

  get status(): 401 | 403 {
    return this.code === "UNAUTHORIZED" ? 401 : 403;
  }
}

/** Vérifie les identifiants. Retourne null sans distinguer email inconnu et mot de passe faux. */
export async function authenticate(email: string, password: string): Promise<SessionUser | null> {
  const user = await getPrisma().user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    return burnPasswordCheck(password).then(() => null);
  }
  if (!(await verifyPassword(user.passwordHash, password))) {
    return null;
  }
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

/** À appeler depuis une Server Action ou un Route Handler uniquement. */
export async function createSession(user: SessionUser): Promise<void> {
  const updated = await getPrisma().user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
    select: { sessionVersion: true },
  });
  const token = await signSessionToken({ sub: user.id, role: user.role, sv: updated.sessionVersion });
  const store = await cookies();
  store.set(SESSION_COOKIE, token, { ...SESSION_COOKIE_OPTIONS, maxAge: SESSION_DURATION_SECONDS });
}

/** À appeler depuis une Server Action ou un Route Handler uniquement. */
export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", EXPIRED_SESSION_COOKIE_OPTIONS);
}

/** Invalide toutes les sessions d'un utilisateur (changement de rôle ou de mot de passe). */
export async function revokeSessions(userId: string): Promise<void> {
  await getPrisma().user.update({
    where: { id: userId },
    data: { sessionVersion: { increment: 1 } },
  });
}

/**
 * Session courante, relue en base à chaque requête : le rôle fait foi côté serveur,
 * pas celui du jeton. Mise en cache pour la durée d'un rendu.
 */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const claims = await verifySessionToken(token);
  if (!claims) return null;

  const user = await getPrisma().user.findUnique({
    where: { id: claims.sub },
    select: { id: true, email: true, name: true, role: true, sessionVersion: true },
  });
  if (!user || user.sessionVersion !== claims.sv) return null;

  return { id: user.id, email: user.email, name: user.name, role: user.role };
});

/** Garde obligatoire en tête de chaque Server Action et Route Handler admin. */
export async function requireRole(minRole: Role): Promise<SessionUser> {
  const session = await getSession();
  if (!session) throw new AuthError("UNAUTHORIZED");
  if (!hasRole(session.role, minRole)) throw new AuthError("FORBIDDEN");
  return session;
}
