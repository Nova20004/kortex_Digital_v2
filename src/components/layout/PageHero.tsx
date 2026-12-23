import type { ReactNode } from "react";
import { HandArrow, HandNote } from "@/components/landing/Decor";
import { HighlightMark, MotionReveal } from "@/components/ui/MotionReveal";

type PageHeroProps = {
  kicker: string;
  titleBefore: string;
  highlight: string;
  titleAfter?: string;
  tone?: "yellow" | "blue" | "violet";
  intro: ReactNode;
  note?: string;
  children?: ReactNode;
};

/** En-tête des pages publiques dédiées, dans la grammaire visuelle de la landing (titre manuscrit surligné). */
export function PageHero({ kicker, titleBefore, highlight, titleAfter = "", tone = "yellow", intro, note, children }: PageHeroProps) {
  return (
    <section className="px-4 pb-10 pt-16 sm:pt-20">
      <div className="mx-auto max-w-5xl text-center">
        <MotionReveal as="p" variant="fade">
          <HandNote className="text-2xl text-[var(--color-blue)]">{kicker}</HandNote>
        </MotionReveal>
        <h1 className="mt-3 font-[family-name:var(--font-hand)] text-[clamp(2.75rem,6vw,5rem)] font-bold leading-[0.98] tracking-[-0.015em] text-[var(--color-text)] [text-wrap:balance]">
          <MotionReveal as="span" variant="mask" className="inline-block">
            {titleBefore}
            <HighlightMark tone={tone} delay={0.45} className="px-2">
              {highlight}
            </HighlightMark>
            {titleAfter}
          </MotionReveal>
        </h1>
        <MotionReveal as="p" variant="fade" delay={150} className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[var(--color-text-muted)]">
          {intro}
        </MotionReveal>
        {note ? (
          <p className="mt-5 flex items-center justify-center gap-2 text-[var(--color-odoo)]" aria-hidden="true">
            <HandNote className="text-lg">{note}</HandNote>
            <HandArrow variant="down" className="h-9 w-6" />
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
