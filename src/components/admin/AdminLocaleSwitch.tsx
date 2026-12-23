"use client";

import { useFormStatus } from "react-dom";
import { localeMeta, locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { setAdminLocaleAction } from "@/server/actions/admin-locale";

function LocaleButton({ item, active }: { item: Locale; active: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name="locale"
      value={item}
      disabled={pending}
      aria-pressed={active}
      title={localeMeta[item].name}
      className={cn(
        "inline-flex min-h-8 min-w-10 items-center justify-center rounded-full px-2.5 text-xs font-semibold transition-colors disabled:opacity-60",
        active ? "bg-[#f6eef4] text-[var(--color-odoo)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-odoo)]",
      )}
    >
      {localeMeta[item].label}
    </button>
  );
}

/** Langue du contenu édité (contenus de la landing, traductions des projets). L'interface admin reste en français. */
export function AdminLocaleSwitch({ locale, className }: { locale: Locale; className?: string }) {
  return (
    <form action={setAdminLocaleAction} className={cn("flex items-center gap-2", className)}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">Contenu</span>
      <span
        role="group"
        aria-label="Langue du contenu édité"
        className="inline-flex items-center rounded-full border border-[var(--color-border)] bg-white p-0.5"
      >
        {locales.map((item) => (
          <LocaleButton key={item} item={item} active={item === locale} />
        ))}
      </span>
    </form>
  );
}
