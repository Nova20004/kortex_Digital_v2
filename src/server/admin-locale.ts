import { cookies } from "next/headers";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

/** Langue du contenu édité dans l'admin (l'interface admin reste en français). */
export const ADMIN_LOCALE_COOKIE = "kortex_admin_locale";

export async function getAdminLocale(): Promise<Locale> {
  const value = (await cookies()).get(ADMIN_LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : defaultLocale;
}
