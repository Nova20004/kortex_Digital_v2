import type { Locale } from "@/i18n/config";
import type { LandingContent, ProjectCategory } from "@/lib/content";

export type Testimonial = {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  /** Satisfaction déclarée, de 0 à 100. */
  satisfaction: number;
  category: ProjectCategory;
};

export type TestimonialRecord = {
  id: string;
  quote: string;
  author: string;
  role: string | null;
  company: string;
  satisfaction: number;
  category: ProjectCategory;
  translations: unknown;
};

/** Identifiant du retour repris de la citation de la landing (migration et seed). */
export const LANDING_QUOTE_ID = "landing-quote";

/** Satisfaction affichée lorsque seule la citation éditable de la landing est disponible. */
export const QUOTE_FALLBACK_SATISFACTION = 96;

function englishFields(translations: unknown): Record<string, unknown> {
  if (!translations || typeof translations !== "object" || Array.isArray(translations)) return {};
  const en = (translations as Record<string, unknown>).en;
  return en && typeof en === "object" && !Array.isArray(en) ? (en as Record<string, unknown>) : {};
}

function pick(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

/** Version publique d'un retour client : en anglais, chaque champ traduit vide reprend le français. */
export function localizeTestimonial(record: TestimonialRecord, locale: Locale): Testimonial {
  const base: Testimonial = {
    id: record.id,
    quote: record.quote,
    author: record.author,
    role: record.role ?? "",
    company: record.company,
    satisfaction: record.satisfaction,
    category: record.category,
  };
  if (locale !== "en") return base;
  const en = englishFields(record.translations);
  return {
    ...base,
    quote: pick(en.quote, base.quote),
    role: pick(en.role, base.role),
    company: pick(en.company, base.company),
  };
}

/**
 * Le retour repris de la citation hérite, tant qu'il n'a pas de traduction saisie,
 * de la citation de la langue demandée (SiteContent ou contenu par défaut).
 */
export function withQuoteTranslation(record: TestimonialRecord, quote: LandingContent["quote"]): TestimonialRecord {
  if (record.id !== LANDING_QUOTE_ID || record.translations) return record;
  return { ...record, translations: { en: { quote: quote.text, company: quote.role } } };
}

/** Repli quand aucun retour n'est publié : la citation éditable de la landing (SiteContent `quote`). */
export function quoteAsTestimonial(quote: LandingContent["quote"]): Testimonial {
  return {
    id: LANDING_QUOTE_ID,
    quote: quote.text,
    author: quote.author,
    role: "",
    company: quote.role,
    satisfaction: QUOTE_FALLBACK_SATISFACTION,
    category: "ODOO",
  };
}

export function averageSatisfaction(testimonials: Pick<Testimonial, "satisfaction">[]): number {
  if (testimonials.length === 0) return 0;
  const total = testimonials.reduce((sum, item) => sum + item.satisfaction, 0);
  return Math.round(total / testimonials.length);
}

/** Index suivant / précédent d'une rotation circulaire. */
export function rotateIndex(current: number, length: number, step: 1 | -1 = 1): number {
  if (length <= 0) return 0;
  return (((current + step) % length) + length) % length;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
