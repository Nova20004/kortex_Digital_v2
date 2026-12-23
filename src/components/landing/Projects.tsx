import type { ReactNode } from "react";
import { AppIcon } from "@/components/landing/AppIcons";
import { HandArrow, HandNote } from "@/components/landing/Decor";
import { ProjectFilters } from "@/components/landing/ProjectFilters";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import type { LandingProject } from "@/lib/content";

const COPY = {
  fr: {
    kicker: "Du concret, pas des promesses !",
    title: "Projets & Cas clients",
    highlight: "Cas clients",
    intro: (
      <>
        Chaque cas montre l&rsquo;écran tel que vos équipes l&rsquo;utilisent : vues Odoo pour les projets ERP,
        scénarios et fil d&rsquo;activité pour les automatisations.
      </>
    ),
    filterNote: "filtrez par expertise",
    more: <>Mais attendez ! Ce n&rsquo;est pas tout.</>,
  },
  en: {
    kicker: "Real results, not promises!",
    title: "Projects & Case studies",
    highlight: "Case studies",
    intro: (
      <>
        Each case shows the screen exactly as your teams use it: Odoo views for ERP projects, workflows and
        activity feeds for automations.
      </>
    ),
    filterNote: "filter by expertise",
    more: <>But wait! There&rsquo;s more.</>,
  },
} satisfies Record<Locale, { kicker: string; title: string; highlight: string; intro: ReactNode; filterNote: string; more: ReactNode }>;

export function Projects({ projects, locale }: { projects: LandingProject[]; locale: Locale }) {
  const t = COPY[locale];

  return (
    <section id="cas-clients" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <MotionReveal as="p" variant="scale" className="flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#0f172a] bg-blue-200 text-[#0f172a] shadow-[3px_3px_0_#0f172a]">
            <AppIcon name="crm" className="h-5 w-5" />
          </span>
          <HandNote className="text-2xl text-[var(--color-blue)]">{t.kicker}</HandNote>
        </MotionReveal>
        <div className="mt-3">
          <SectionHeading title={t.title} highlight={t.highlight} tone="yellow" />
        </div>
        <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-muted)]">{t.intro}</p>
        <p className="mt-6 flex items-center justify-center gap-2 text-[var(--color-odoo)]" aria-hidden="true">
          <HandNote className="text-lg">{t.filterNote}</HandNote>
          <HandArrow variant="down" className="h-9 w-6" />
        </p>
        <MotionReveal variant="rise" delay={150} className="mt-2">
          <ProjectFilters projects={projects} />
        </MotionReveal>
        <MotionReveal
          as="p"
          variant="fade"
          ariaHidden
          className="mt-12 flex items-center justify-center gap-3 text-[var(--color-text)]"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6 text-amber-400" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z" />
          </svg>
          <HandNote className="text-2xl">{t.more}</HandNote>
          <HandArrow variant="down" className="h-10 w-6 text-slate-400" />
        </MotionReveal>
      </div>
    </section>
  );
}
