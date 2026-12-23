export const siteName = "Kortex Digital";
export const siteLocale = "fr-FR";
export const siteOgLocale = "fr_FR";

export const siteUrl = (process.env.AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");

export function absoluteUrl(path = "/"): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
