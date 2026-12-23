export const siteName = "Kortex Digital";
export const siteLocale = "fr-FR";

export const siteUrl = (process.env.AUTH_URL || "http://localhost:3000").replace(/\/+$/, "");

export function absoluteUrl(path = "/"): string {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Image Open Graph générée par `app/opengraph-image.tsx`. Déclarée explicitement : un objet `openGraph`
 * défini dans `[lang]` remplace celui hérité du fichier racine, image comprise.
 */
export const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Kortex Digital : intégration Odoo ERP, automatisation n8n / Make et agents IA B2B",
};
