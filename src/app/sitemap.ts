import type { MetadataRoute } from "next";
import { localePath, locales, pageAlternates, publicPages, type PublicPage } from "@/i18n/config";
import { absoluteUrl } from "@/lib/site";

const pageSettings: Record<PublicPage, { changeFrequency: "weekly" | "monthly"; priority: number }> = {
  "/": { changeFrequency: "weekly", priority: 1 },
  "/cas-clients": { changeFrequency: "weekly", priority: 0.8 },
  "/tarification": { changeFrequency: "monthly", priority: 0.7 },
};

/** Les six URL publiques (3 pages x FR/EN), chacune avec ses alternatives hreflang. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return publicPages.flatMap((page) => {
    const { languages } = pageAlternates("fr", page);
    const alternates = {
      languages: Object.fromEntries(Object.entries(languages).map(([lang, path]) => [lang, absoluteUrl(path)])),
    };
    return locales.map((locale) => ({
      url: absoluteUrl(localePath(locale, page)),
      lastModified,
      ...pageSettings[page],
      alternates,
    }));
  });
}
