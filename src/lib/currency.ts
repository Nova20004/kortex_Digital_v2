import type { Locale } from "@/i18n/config";
import { formatNumber } from "@/lib/motion";

/**
 * Devises d'affichage de la tarification. La grille est établie en euros ; USD et MGA sont des
 * conversions INDICATIVES à taux fixes (aucun flux de change en temps réel n'est branché).
 * Mettre à jour les taux et la date ensemble.
 */
export const currencies = ["EUR", "USD", "MGA"] as const;
export type Currency = (typeof currencies)[number];

export const DEFAULT_CURRENCY: Currency = "EUR";

/** Unités de devise pour 1 euro, à vérifier avant toute communication commerciale. */
export const REFERENCE_RATES: Record<Currency, number> = { EUR: 1, USD: 1.17, MGA: 5200 };
export const RATES_REFERENCE_DATE = "2026-12-23";

export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && (currencies as readonly string[]).includes(value);
}

export const currencyLabels: Record<Locale, Record<Currency, string>> = {
  fr: { EUR: "Euro (EUR)", USD: "Dollar US (USD)", MGA: "Ariary (MGA)" },
  en: { EUR: "Euro (EUR)", USD: "US dollar (USD)", MGA: "Ariary (MGA)" },
};

export const currencySymbols: Record<Currency, string> = { EUR: "€", USD: "$", MGA: "Ar" };

/** Pas d'arrondi des prix affichés : dizaine pour EUR / USD, dizaine de milliers pour l'ariary. */
const PRICE_STEP: Record<Currency, number> = { EUR: 10, USD: 10, MGA: 10_000 };

export function convertFromEur(amountEur: number, currency: Currency): number {
  return amountEur * REFERENCE_RATES[currency];
}

export function convertToEur(amount: number, currency: Currency): number {
  return amount / REFERENCE_RATES[currency];
}

export function roundPrice(amount: number, currency: Currency): number {
  const step = PRICE_STEP[currency];
  return Math.round(amount / step) * step;
}

/** Montant entier formaté de façon déterministe (identique serveur / client, sans dépendre d'ICU). */
export function formatMoney(value: number, currency: Currency, locale: Locale): string {
  const amount = formatNumber(Math.round(value), 0, locale);
  if (currency === "MGA") return `${amount}\u00a0Ar`;
  const symbol = currencySymbols[currency];
  return locale === "fr" ? `${amount}\u00a0${symbol}` : `${symbol}${amount}`;
}

/** Date de référence lisible : 23/12/2026 en français, 2026-12-23 en anglais. */
export function formatReferenceDate(locale: Locale): string {
  const [year, month, day] = RATES_REFERENCE_DATE.split("-");
  return locale === "fr" ? `${day}/${month}/${year}` : RATES_REFERENCE_DATE;
}

/** Mention affichée sous toute conversion : taux fixe, à vérifier, daté. */
export function conversionNotice(currency: Currency, locale: Locale): string | null {
  if (currency === "EUR") return null;
  const rate = formatNumber(REFERENCE_RATES[currency], currency === "MGA" ? 0 : 2, locale);
  const date = formatReferenceDate(locale);
  return locale === "fr"
    ? `Conversion indicative (taux de référence à vérifier) : 1 € = ${rate} ${currencySymbols[currency]}, au ${date}.`
    : `Indicative conversion (reference rate to be checked): €1 = ${rate} ${currencySymbols[currency]}, as of ${date}.`;
}
