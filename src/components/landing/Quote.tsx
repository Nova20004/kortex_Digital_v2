import { HandArrow, HandNote, Sticker } from "@/components/landing/Decor";
import { QuoteRotator } from "@/components/landing/QuoteRotator";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import type { LandingProject } from "@/lib/content";
import type { Testimonial } from "@/lib/testimonials";

const COPY = {
  fr: {
    title: "Ils ont arrêté de ressaisir",
    highlight: "arrêté de ressaisir",
    sticker: "Retour client",
    resultsNote: "résultats mesurés",
    sectorsLabel: "Secteurs accompagnés",
    sectors: ["Négoce B2B", "Industrie", "Distribution", "Services aux entreprises"],
  },
  en: {
    title: "They stopped re-keying data",
    highlight: "stopped re-keying",
    sticker: "Client feedback",
    resultsNote: "measured results",
    sectorsLabel: "Sectors we support",
    sectors: ["B2B wholesale", "Manufacturing", "Distribution", "Business services"],
  },
} satisfies Record<
  Locale,
  { title: string; highlight: string; sticker: string; resultsNote: string; sectorsLabel: string; sectors: string[] }
>;

export function Quote({
  testimonials,
  projects,
  locale,
}: {
  testimonials: Testimonial[];
  projects: LandingProject[];
  locale: Locale;
}) {
  const t = COPY[locale];
  const sectors = t.sectors;
  const highlights = projects
    .filter((project) => project.metrics.length > 0)
    .slice(0, 3)
    .map((project) => ({ id: project.id, metric: project.metrics[0], title: project.title }));

  return (
    <section id="preuves" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading title={t.title} highlight={t.highlight} tone="yellow" />
        <div className="mt-14 grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <MotionReveal variant="tilt">
            <QuoteRotator testimonials={testimonials} sticker={t.sticker} />
          </MotionReveal>

          <div className="relative">
            <div className="pointer-events-none absolute -top-12 right-2 hidden items-end gap-1 text-[var(--color-odoo)] lg:flex" aria-hidden="true">
              <HandNote className="text-lg">{t.resultsNote}</HandNote>
              <HandArrow variant="down" className="h-10 w-6" />
            </div>
            <MotionReveal as="ul" stagger={0.12} delay={250} className="grid gap-4">
              {highlights.map((item, index) => (
                <MotionItem
                  as="li"
                  variant="right"
                  hover
                  key={item.id}
                  className="flex items-center gap-4 rounded-2xl border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-card)]"
                >
                  <span
                    className={`min-w-36 whitespace-nowrap font-[family-name:var(--font-hand)] text-3xl font-bold leading-none ${
                      ["text-[var(--color-odoo)]", "text-[var(--color-blue)]", "text-[var(--color-emerald)]"][index % 3]
                    }`}
                  >
                    {item.metric.value}
                  </span>
                  <span className="text-sm">
                    <span className="block font-semibold text-[var(--color-text)]">{item.metric.label}</span>
                    <span className="block text-[var(--color-text-muted)]">{item.title}</span>
                  </span>
                </MotionItem>
              ))}
            </MotionReveal>
          </div>
        </div>
        <MotionReveal as="ul" stagger={0.08} ariaLabel={t.sectorsLabel} className="mt-12 flex flex-wrap items-center justify-center gap-3">
          {sectors.map((sector, index) => (
            <MotionItem as="li" variant="scale" key={sector}>
              <Sticker tone="white" rotate={index % 2 === 0 ? "-rotate-2" : "rotate-2"} plain>
                {sector}
              </Sticker>
            </MotionItem>
          ))}
        </MotionReveal>
      </div>
    </section>
  );
}
