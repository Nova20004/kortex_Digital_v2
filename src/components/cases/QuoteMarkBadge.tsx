import { cn } from "@/lib/utils";

const QUOTE_PATH = "M4 34V20C4 10 9 4 18 2l2 5c-5 2-7 5-7 9h7v18Zm24 0V20c0-10 5-16 14-18l2 5c-5 2-7 5-7 9h7v18Z";

const SHADOW_TONES = {
  blue: "text-[var(--color-blue)]",
  emerald: "text-[var(--color-emerald)]",
  yellow: "text-amber-300",
} as const;

export type QuoteMarkTone = keyof typeof SHADOW_TONES;

/** Guillemets décoratifs posés à cheval sur le bord supérieur d'une carte (parent en `relative`, sans `overflow-hidden`). */
export function QuoteMarkBadge({ tone = "blue", className }: { tone?: QuoteMarkTone; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute -top-5 left-5 z-10 flex h-11 w-12 -rotate-3 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]",
        className,
      )}
    >
      <svg viewBox="0 0 52 40" className="h-7 w-8" focusable="false">
        <path d={QUOTE_PATH} transform="translate(4 4)" fill="currentColor" className={SHADOW_TONES[tone]} />
        <path d={QUOTE_PATH} fill="var(--color-odoo)" />
      </svg>
    </span>
  );
}
