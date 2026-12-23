import { NextRequest } from "next/server";
import type { Role } from "@/generated/prisma/enums";
import { getPrisma } from "@/server/db";
import { SESSION_COOKIE, signSessionToken } from "@/server/session-token";
import { runtime } from "./next-runtime";

/** Vide la base de test, après avoir vérifié que la connexion vise bien le schéma de test. */
export async function resetDatabase() {
  const prisma = getPrisma();
  const expected = new URL(process.env.DATABASE_URL ?? "").searchParams.get("schema");
  const [{ schema }] = await prisma.$queryRaw<{ schema: string }[]>`SELECT current_schema() AS schema`;
  if (!expected || expected === "public" || schema !== expected) {
    throw new Error(`Refusing to reset schema "${schema}"`);
  }
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.analyticsEvent.deleteMany(),
    prisma.lead.deleteMany(),
    prisma.project.deleteMany(),
    prisma.testimonial.deleteMany(),
    prisma.webhookConfig.deleteMany(),
    prisma.siteContent.deleteMany(),
    prisma.roiConfig.deleteMany(),
    prisma.user.deleteMany(),
  ]);
}

let userCounter = 0;

export async function createUser(role: Role, name = `${role.toLowerCase()} test`) {
  userCounter += 1;
  return getPrisma().user.create({
    data: { name, email: `${role.toLowerCase()}-${userCounter}@kortex-test.invalid`, role, passwordHash: "unused-in-tests" },
  });
}

/** Simule un cookie de session valide pour l'utilisateur (même jeton que `createSession`). */
export async function loginAs(user: { id: string; role: Role; sessionVersion: number }) {
  const token = await signSessionToken({ sub: user.id, role: user.role, sv: user.sessionVersion });
  runtime.cookies.set(SESSION_COOKIE, token);
}

export function form(values: Record<string, string | number | boolean | undefined>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== false) data.set(key, value === true ? "on" : String(value));
  }
  return data;
}

export function jsonRequest(url: string, body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest(new URL(url, "http://localhost"), {
    method: "POST",
    headers: { "content-type": "application/json", host: "localhost", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

export const idle = { status: "idle" as const };
