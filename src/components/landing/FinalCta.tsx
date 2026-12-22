import { HandArrow, HandNote, Sticker } from "@/components/landing/Decor";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";

export function FinalCta() {
  return (
    <section className="px-4 pb-24 pt-8">
      <div className="paper-grid relative mx-auto max-w-5xl overflow-hidden rounded-[36px] border border-[var(--color-border)] px-6 py-14 text-center shadow-[var(--shadow-card)] sm:px-12">
        <Sticker tone="yellow" rotate="-rotate-6" className="absolute left-6 top-6">
          20 min · offert
        </Sticker>
        <h2 className="mx-auto max-w-2xl font-[family-name:var(--font-hand)] text-4xl font-bold leading-tight text-[var(--color-text)] sm:text-5xl">
          On regarde vos flux <span className="hl hl-yellow">ensemble</span> ?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-[var(--color-text-muted)]">
          Un échange de 20 minutes pour repérer vos ressaisies les plus coûteuses et chiffrer le gain possible. Sans
          engagement.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <LeadCtaButton intent="AUDIT">Réserver un audit (20 min)</LeadCtaButton>
          <a
            href="#simulateur"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-text)]"
          >
            Estimer mon ROI
          </a>
        </div>
        <p className="mt-6 inline-flex items-center gap-2 text-[var(--color-odoo)]" aria-hidden="true">
          <HandArrow variant="curve" className="h-7 w-10 -scale-x-100" />
          <HandNote className="text-xl">pas de slides, que du concret</HandNote>
        </p>
      </div>
    </section>
  );
}
