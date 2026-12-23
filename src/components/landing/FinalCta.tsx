import { HandArrow, HandNote, Sticker } from "@/components/landing/Decor";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";
import { HighlightMark, MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import { localePath, type Locale } from "@/i18n/config";

const COPY = {
  fr: {
    sticker: "20 min · offert",
    titleBefore: "On regarde vos flux ",
    titleHighlight: "ensemble",
    titleAfter: " ?",
    body: "Un échange de 20 minutes pour repérer vos ressaisies les plus coûteuses et chiffrer le gain possible. Sans engagement.",
    primaryCta: "Réserver un audit (20 min)",
    secondaryCta: "Estimer mon ROI",
    note: "pas de slides, que du concret",
  },
  en: {
    sticker: "20 min · free",
    titleBefore: "Shall we review your flows ",
    titleHighlight: "together",
    titleAfter: "?",
    body: "A 20-minute call to spot your most costly manual re-entries and quantify the potential gains. No commitment.",
    primaryCta: "Book an audit (20 min)",
    secondaryCta: "Estimate my ROI",
    note: "no slides, just concrete answers",
  },
} satisfies Record<
  Locale,
  {
    sticker: string;
    titleBefore: string;
    titleHighlight: string;
    titleAfter: string;
    body: string;
    primaryCta: string;
    secondaryCta: string;
    note: string;
  }
>;

export function FinalCta({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  return (
    <section className="px-4 pb-24 pt-8">
      <MotionReveal
        variant="scale"
        className="paper-grid relative mx-auto max-w-5xl overflow-hidden rounded-[36px] border border-[var(--color-border)] px-6 py-14 text-center shadow-[var(--shadow-card)] sm:px-12"
      >
        <MotionReveal as="span" variant="scale" delay={450} className="absolute left-6 top-6 inline-flex">
          <Sticker tone="yellow" rotate="-rotate-6">
            {t.sticker}
          </Sticker>
        </MotionReveal>
        <MotionReveal stagger={0.1} delay={150}>
          <MotionItem variant="fade">
            <h2 className="mx-auto max-w-2xl font-[family-name:var(--font-hand)] text-4xl font-bold leading-tight text-[var(--color-text)] sm:text-5xl">
              {t.titleBefore}
              <HighlightMark delay={0.6}>{t.titleHighlight}</HighlightMark>
              {t.titleAfter}
            </h2>
          </MotionItem>
          <MotionItem variant="fade">
            <p className="mx-auto mt-4 max-w-xl text-[var(--color-text-muted)]">{t.body}</p>
          </MotionItem>
          <MotionItem variant="fade" className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <LeadCtaButton intent="AUDIT">{t.primaryCta}</LeadCtaButton>
            <a
              href={localePath(locale, "/#simulateur")}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-text)] transition hover:-translate-y-0.5 hover:border-[var(--color-odoo)]/40"
            >
              {t.secondaryCta}
            </a>
          </MotionItem>
          <MotionItem variant="fade">
            <p className="mt-6 inline-flex items-center gap-2 text-[var(--color-odoo)]" aria-hidden="true">
              <HandArrow variant="curve" className="h-7 w-10 -scale-x-100" />
              <HandNote className="text-xl">{t.note}</HandNote>
            </p>
          </MotionItem>
        </MotionReveal>
      </MotionReveal>
    </section>
  );
}
