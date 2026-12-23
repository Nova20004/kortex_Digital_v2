import { HandArrow, HandNote, Sticker } from "@/components/landing/Decor";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";
import { HighlightMark, MotionItem, MotionReveal } from "@/components/ui/MotionReveal";

export function FinalCta() {
  return (
    <section className="px-4 pb-24 pt-8">
      <MotionReveal
        variant="scale"
        className="paper-grid relative mx-auto max-w-5xl overflow-hidden rounded-[36px] border border-[var(--color-border)] px-6 py-14 text-center shadow-[var(--shadow-card)] sm:px-12"
      >
        <MotionReveal as="span" variant="scale" delay={450} className="absolute left-6 top-6 inline-flex">
          <Sticker tone="yellow" rotate="-rotate-6">
            20 min · offert
          </Sticker>
        </MotionReveal>
        <MotionReveal stagger={0.1} delay={150}>
          <MotionItem variant="fade">
            <h2 className="mx-auto max-w-2xl font-[family-name:var(--font-hand)] text-4xl font-bold leading-tight text-[var(--color-text)] sm:text-5xl">
              On regarde vos flux <HighlightMark delay={0.6}>ensemble</HighlightMark> ?
            </h2>
          </MotionItem>
          <MotionItem variant="fade">
            <p className="mx-auto mt-4 max-w-xl text-[var(--color-text-muted)]">
              Un échange de 20 minutes pour repérer vos ressaisies les plus coûteuses et chiffrer le gain possible.
              Sans engagement.
            </p>
          </MotionItem>
          <MotionItem variant="fade" className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <LeadCtaButton intent="AUDIT">Réserver un audit (20 min)</LeadCtaButton>
            <a
              href="#simulateur"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-text)] transition hover:-translate-y-0.5 hover:border-[var(--color-odoo)]/40"
            >
              Estimer mon ROI
            </a>
          </MotionItem>
          <MotionItem variant="fade">
            <p className="mt-6 inline-flex items-center gap-2 text-[var(--color-odoo)]" aria-hidden="true">
              <HandArrow variant="curve" className="h-7 w-10 -scale-x-100" />
              <HandNote className="text-xl">pas de slides, que du concret</HandNote>
            </p>
          </MotionItem>
        </MotionReveal>
      </MotionReveal>
    </section>
  );
}
