"use server";

import { cookies } from "next/headers";
import { isLocale } from "@/i18n/config";
import { guardAction, isActionState } from "@/server/admin-guard";
import { ADMIN_LOCALE_COOKIE } from "@/server/admin-locale";

/** Choix de la langue du contenu édité (FR | EN) : cookie limité à l'espace admin. */
export async function setAdminLocaleAction(formData: FormData): Promise<void> {
  const session = await guardAction("VIEWER");
  if (isActionState(session)) return;
  const locale = formData.get("locale");
  if (!isLocale(locale)) return;
  (await cookies()).set(ADMIN_LOCALE_COOKIE, locale, {
    path: "/admin",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
}
