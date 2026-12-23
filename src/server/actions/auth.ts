"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { logAudit } from "@/server/audit";
import { authenticate, createSession, destroySession, getSession } from "@/server/auth";
import { getClientIp, rateLimit } from "@/server/rate-limit";
import { loginSchema } from "@/server/schemas";

export type LoginState = {
  status: "idle" | "error" | "rate_limited";
  message?: string;
  email?: string;
  retryAfterMinutes?: number;
};

const LOGIN_LIMIT = { scope: "login", limit: 10, windowSeconds: 15 * 60 };
const INVALID_CREDENTIALS = "Email ou mot de passe incorrect.";

/** Cible de redirection interne à l'espace admin uniquement (pas de redirection ouverte). */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  if (!/^\/admin(\/|\?|$)/.test(next) || next.startsWith("/admin/login")) return "/admin";
  return next;
}

export async function loginAction(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().slice(0, 254);
  const ip = getClientIp(await headers());

  const limit = await rateLimit(ip, LOGIN_LIMIT);
  if (!limit.allowed) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
    return {
      status: "rate_limited",
      email,
      retryAfterMinutes: minutes,
      message: `Trop de tentatives de connexion. Réessayez dans ${minutes} minute${minutes > 1 ? "s" : ""}.`,
    };
  }

  const parsed = loginSchema.safeParse({ email, password: String(formData.get("password") ?? "") });
  if (!parsed.success) return { status: "error", email, message: INVALID_CREDENTIALS };

  let user;
  try {
    user = await authenticate(parsed.data.email, parsed.data.password);
  } catch {
    console.error("[auth] login failed unexpectedly");
    return { status: "error", email, message: "Connexion impossible pour le moment. Réessayez dans un instant." };
  }

  if (!user) {
    await logAudit({ actorId: null, action: "auth.login_failed", entityType: "auth" });
    return { status: "error", email, message: INVALID_CREDENTIALS };
  }

  await createSession(user);
  await logAudit({ actorId: user.id, action: "auth.login", entityType: "auth", entityId: user.id });
  redirect(safeNext(formData.get("next")));
}

export async function logoutAction(): Promise<void> {
  const session = await getSession();
  await destroySession();
  if (session) await logAudit({ actorId: session.id, action: "auth.logout", entityType: "auth", entityId: session.id });
  redirect("/admin/login");
}
