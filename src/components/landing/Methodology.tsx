import { HandNote, Sticker } from "@/components/landing/Decor";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { HighlightMark, MotionItem, MotionReveal, PulseArrow } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import type { LandingContent } from "@/lib/content";

const COPY = {
  fr: {
    intro:
      "Quatre étapes courtes, un livrable concret à chaque fois. Vous pouvez arrêter après l’audit : il vous appartient.",
    extras: [
      { duration: "Semaine 1", deliverable: "Carte des flux et gains rapides" },
      { duration: "Semaine 2", deliverable: "Backlog priorisé et chiffré" },
      { duration: "Semaines 3 à 8", deliverable: "Flux en production, testés" },
      { duration: "En continu", deliverable: "Guide équipe et support" },
    ],
    deliverableLabel: "Livrable :",
    auditBefore: "L’audit de 20 min est ",
    auditHighlight: "offert",
  },
  en: {
    intro: "Four short phases, each with a concrete deliverable. You can stop after the audit: it’s yours to keep.",
    extras: [
      { duration: "Week 1", deliverable: "Flow map and quick wins" },
      { duration: "Week 2", deliverable: "Prioritized, costed backlog" },
      { duration: "Weeks 3 to 8", deliverable: "Tested flows in production" },
      { duration: "Ongoing", deliverable: "Team guide and support" },
    ],
    deliverableLabel: "Deliverable:",
    auditBefore: "The 20-min audit is ",
    auditHighlight: "free",
  },
} satisfies Record<
  Locale,
  {
    intro: string;
    extras: { duration: string; deliverable: string }[];
    deliverableLabel: string;
    auditBefore: string;
    auditHighlight: string;
  }
>;

export function Methodology({ data, locale }: { data: LandingContent["methodology"]; locale: Locale }) {
  const t = COPY[locale];
  const extras = t.extras;
  return (
    <section id="methode" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={data.title} tone="blue" />
        <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-muted)]">{t.intro}</p>
        <MotionReveal as="ol" stagger={0.12} className="mt-12 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {data.steps.map((step, index) => {
            const extra = extras[index % extras.length];
            return (
              <MotionItem
                as="li"
                variant="rise"
                hover
                key={step.code}
                className="relative flex h-full flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 text-left shadow-[var(--shadow-card)]"
              >
                <div className="flex items-start justify-between">
                  <span className="font-[family-name:var(--font-hand)] text-5xl font-bold leading-none text-[var(--color-odoo)]">
                    {step.code}
                  </span>
                  <Sticker tone={index === 0 ? "yellow" : "white"} rotate={index % 2 === 0 ? "rotate-3" : "-rotate-2"}>
                    {extra.duration}
                  </Sticker>
                </div>
                <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-text)]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{step.text}</p>
                <p className="mt-auto border-t border-dashed border-[var(--color-border)] pt-4 text-xs text-slate-600">
                  <span className="font-semibold text-[var(--color-text)]">{t.deliverableLabel}</span> {extra.deliverable}
                </p>
                {index < data.steps.length - 1 ? (
                  <PulseArrow
                    index={index}
                    className="absolute -right-[38px] top-12 hidden h-5 w-9 text-[var(--color-odoo)] lg:block"
                  />
                ) : null}
              </MotionItem>
            );
          })}
        </MotionReveal>
        <p className="mt-8 text-center">
          <HandNote className="text-2xl text-[var(--color-odoo)]">
            {t.auditBefore}
            <HighlightMark delay={0.4}>{t.auditHighlight}</HighlightMark>
          </HandNote>
        </p>
      </div>
    </section>
  );
}
