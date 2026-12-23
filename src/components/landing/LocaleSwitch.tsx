"use client";

import { localeMeta, localePath, locales, type Locale } from "@/i18n/config";
import { useCurrentPage, useLocale } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

const COPY = {
  fr: { label: "Langue du site" },
  en: { label: "Site language" },
} satisfies Record<Locale, { label: string }>;

/** Bascule FR | EN vers la même page dans l'autre langue (liens `hreflang`, crawlables). */
export function LocaleSwitch({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const locale = useLocale();
  const page = useCurrentPage();

  return (
    <nav
      aria-label={COPY[locale].label}
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--color-border)] bg-white p-0.5 text-xs font-semibold",
        className,
      )}
    >
      {locales.map((item) => {
        const active = item === locale;
        return (
          <a
            key={item}
            href={localePath(item, page)}
            hrefLang={localeMeta[item].hreflang}
            lang={localeMeta[item].htmlLang}
            aria-current={active ? "true" : undefined}
            title={localeMeta[item].name}
            onClick={onNavigate}
            className={cn(
              "inline-flex min-h-8 min-w-9 items-center justify-center rounded-full px-2.5 transition-colors",
              active
                ? "bg-[#f6eef4] text-[var(--color-odoo)]"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-odoo)]",
            )}
          >
            {localeMeta[item].label}
          </a>
        );
      })}
    </nav>
  );
}
