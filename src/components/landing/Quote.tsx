import { HandArrow, HandNote, Sticker } from "@/components/landing/Decor";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import type { LandingContent, LandingProject } from "@/lib/content";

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
  data,
  projects,
  locale,
}: {
  data: LandingContent["quote"];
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
          <figure className="relative rounded-[32px] border border-[var(--color-border)] bg-white px-6 pb-8 pt-12 text-center shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:px-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 48 36"
              className="absolute left-1/2 top-0 h-10 w-12 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-[var(--color-odoo)] p-2 text-white"
            >
              <path
                d="M4 34V20C4 10 9 4 18 2l2 5c-5 2-7 5-7 9h7v18Zm24 0V20c0-10 5-16 14-18l2 5c-5 2-7 5-7 9h7v18Z"
                fill="currentColor"
              />
            </svg>
            <Sticker tone="yellow" rotate="rotate-6" className="absolute -right-3 -top-3">
              {t.sticker}
            </Sticker>
            <blockquote className="text-balance font-[family-name:var(--font-hand)] text-3xl font-semibold leading-snug text-[var(--color-text)] sm:text-4xl">
              {data.text}
            </blockquote>
            <figcaption className="mt-6 flex items-center justify-center gap-3 text-left text-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] font-bold text-[var(--color-odoo)] ring-1 ring-[var(--color-border)]">
                DO
              </span>
              <span>
                <span className="block font-semibold text-[var(--color-text)]">{data.author}</span>
                <span className="block text-[var(--color-text-muted)]">{data.role}</span>
              </span>
            </figcaption>
          </figure>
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
