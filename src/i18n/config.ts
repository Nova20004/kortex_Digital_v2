export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export type ContentLocale = "fr-FR" | "en-US";

export const localeMeta: Record<
  Locale,
  { label: string; name: string; htmlLang: string; hreflang: string; ogLocale: string; contentLocale: ContentLocale }
> = {
  fr: { label: "FR", name: "Français", htmlLang: "fr", hreflang: "fr-FR", ogLocale: "fr_FR", contentLocale: "fr-FR" },
  en: { label: "EN", name: "English", htmlLang: "en", hreflang: "en", ogLocale: "en_US", contentLocale: "en-US" },
};

export const contentLocales: readonly ContentLocale[] = ["fr-FR", "en-US"];

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Pages publiques, identifiées par leur chemin interne (slug français, dossier sous `src/app/[lang]`). */
export const publicPages = ["/", "/cas-clients", "/tarification"] as const;
export type PublicPage = (typeof publicPages)[number];

const englishSlugs: Record<string, string> = {
  "/cas-clients": "/case-studies",
  "/tarification": "/pricing",
};
const internalFromEnglish = Object.fromEntries(Object.entries(englishSlugs).map(([fr, en]) => [en, fr]));

function splitHash(path: string): [string, string] {
  const index = path.indexOf("#");
  return index === -1 ? [path, ""] : [path.slice(0, index), path.slice(index)];
}

/** URL publique d'une page interne : `/tarification` devient `/tarification` (fr) ou `/en/pricing` (en). */
export function localePath(locale: Locale, path: string = "/"): string {
  const [rawPath, hash] = splitHash(path.startsWith("/") || path.startsWith("#") ? path : `/${path}`);
  const internal = rawPath === "" ? "/" : rawPath;
  if (locale === defaultLocale) return `${internal}${hash}`;
  const slug = englishSlugs[internal] ?? internal;
  return `${slug === "/" ? "/en" : `/en${slug}`}${hash}`;
}

export type ResolvedPath =
  | { kind: "rewrite"; locale: Locale; internal: string }
  | { kind: "redirect"; to: string };

/**
 * Résolution d'une URL publique, utilisée par le proxy.
 * - `/fr/...` : redirection vers l'URL sans préfixe (une seule URL française).
 * - `/en/cas-clients` : redirection vers le slug anglais `/en/case-studies`.
 * - sinon : chemin interne `/{locale}{page}` servi par `src/app/[lang]`.
 */
export function resolvePublicPath(pathname: string): ResolvedPath {
  if (pathname === "/fr" || pathname.startsWith("/fr/")) {
    return { kind: "redirect", to: pathname.slice(3) || "/" };
  }
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const rest = pathname.slice(3) || "/";
    if (englishSlugs[rest]) return { kind: "redirect", to: `/en${englishSlugs[rest]}` };
    return { kind: "rewrite", locale: "en", internal: internalFromEnglish[rest] ?? rest };
  }
  return { kind: "rewrite", locale: "fr", internal: pathname };
}

/** Langue et page interne d'une URL publique (pour le switch de langue et la mesure d'audience). */
export function parsePublicPath(pathname: string): { locale: Locale; internal: string } {
  const resolved = resolvePublicPath(pathname);
  if (resolved.kind === "rewrite") return { locale: resolved.locale, internal: resolved.internal };
  return parsePublicPath(resolved.to);
}

/** Les six URL publiques indexables (3 pages x 2 langues). */
export const publicUrls: readonly string[] = locales.flatMap((locale) => publicPages.map((page) => localePath(locale, page)));

/** `alternates` Next pour une page : canonical de la langue courante + hreflang. */
export function pageAlternates(locale: Locale, page: PublicPage) {
  return {
    canonical: localePath(locale, page),
    languages: {
      [localeMeta.fr.hreflang]: localePath("fr", page),
      [localeMeta.en.hreflang]: localePath("en", page),
      "x-default": localePath(defaultLocale, page),
    },
  };
}
