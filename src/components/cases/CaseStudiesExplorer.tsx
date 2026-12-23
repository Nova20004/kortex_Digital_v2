"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Sticker } from "@/components/landing/Decor";
import { ProjectFilters } from "@/components/landing/ProjectFilters";
import { MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import type { LandingProject } from "@/lib/content";
import { AE_EASE, AE_SNAP, SPRING_CARD, SPRING_POP } from "@/lib/motion";
import { filterProjects, type ProjectFilter } from "@/lib/project-filters";
import { averageSatisfaction, type Testimonial } from "@/lib/testimonials";

const COPY = {
  fr: {
    filtersLabel: "Filtrer les retours clients et les projets",
    filters: [
      { id: "ALL", label: "Tous" },
      { id: "ODOO", label: "Odoo ERP" },
      { id: "N8N", label: "n8n & Agents IA" },
    ],
    testimonialsTitle: "Retours clients",
    projectsTitle: "Projets livrés",
    satisfaction: "Satisfaction",
    average: "Satisfaction moyenne",
    example: "Exemple",
    emptyTestimonials: "Aucun retour client dans cette catégorie pour le moment.",
    exampleNote: "Les retours marqués « Exemple » sont illustratifs, en attendant la publication de nouveaux témoignages.",
  },
  en: {
    filtersLabel: "Filter client feedback and projects",
    filters: [
      { id: "ALL", label: "All" },
      { id: "ODOO", label: "Odoo ERP" },
      { id: "N8N", label: "n8n & AI agents" },
    ],
    testimonialsTitle: "Client feedback",
    projectsTitle: "Delivered projects",
    satisfaction: "Satisfaction",
    average: "Average satisfaction",
    example: "Example",
    emptyTestimonials: "No client feedback in this category yet.",
    exampleNote: "Feedback marked “Example” is illustrative, until new testimonials are published.",
  },
} satisfies Record<
  Locale,
  {
    filtersLabel: string;
    filters: { id: ProjectFilter; label: string }[];
    testimonialsTitle: string;
    projectsTitle: string;
    satisfaction: string;
    average: string;
    example: string;
    emptyTestimonials: string;
    exampleNote: string;
  }
>;

const ACCENTS = ["var(--color-odoo)", "var(--color-blue)", "var(--color-emerald)"];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function CaseStudiesExplorer({ testimonials, projects }: { testimonials: Testimonial[]; projects: LandingProject[] }) {
  const locale = useLocale();
  const t = COPY[locale];
  const [filter, setFilter] = useState<ProjectFilter>("ALL");

  const visibleTestimonials = useMemo(() => filterProjects(testimonials, filter), [testimonials, filter]);
  const average = averageSatisfaction(visibleTestimonials);
  const hasExamples = testimonials.some((item) => item.isExample);

  return (
    <section className="px-4 pb-20">
      <div className="mx-auto max-w-6xl">
        <LayoutGroup id="case-filters">
          <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.filtersLabel}>
            {t.filters.map((item) => {
              const active = filter === item.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(item.id)}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_POP}
                  className={`relative min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                    active
                      ? "border-transparent text-white"
                      : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-odoo)]"
                  }`}
                >
                  {active ? (
                    <motion.span
                      layoutId="case-filter-pill"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[var(--color-odoo)]"
                      transition={SPRING_CARD}
                    />
                  ) : null}
                  <span className="relative">{item.label}</span>
                </motion.button>
              );
            })}
          </div>
        </LayoutGroup>

        <div className="mt-12 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-[family-name:var(--font-hand)] text-4xl font-bold text-[var(--color-text)] sm:text-5xl">
            {t.testimonialsTitle}
          </h2>
          {visibleTestimonials.length > 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]" aria-live="polite">
              {t.average}{" "}
              <span className="font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-emerald)]">
                {average}
                {locale === "fr" ? "\u00a0%" : "%"}
              </span>
            </p>
          ) : null}
        </div>

        <motion.ul layout className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleTestimonials.map((item, index) => (
              <motion.li
                layout
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: AE_EASE } }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2, ease: AE_SNAP } }}
                className="relative flex flex-col rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)]"
              >
                {item.isExample ? (
                  <Sticker tone="white" rotate={index % 2 === 0 ? "rotate-3" : "-rotate-3"} className="absolute -right-2 -top-3">
                    {t.example}
                  </Sticker>
                ) : null}
                <figure className="flex flex-1 flex-col">
                  <blockquote className="flex-1 font-[family-name:var(--font-hand)] text-2xl font-semibold leading-snug text-[var(--color-text)]">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 text-sm">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] font-bold ring-1 ring-[var(--color-border)]"
                      style={{ color: ACCENTS[index % ACCENTS.length] }}
                    >
                      {initials(item.author)}
                    </span>
                    <span>
                      <span className="block font-semibold text-[var(--color-text)]">{item.author}</span>
                      <span className="block text-[var(--color-text-muted)]">
                        {[item.role, item.company].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                  </figcaption>
                </figure>
                <div className="mt-5 border-t border-dashed border-[var(--color-border)] pt-4">
                  <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                    <span>{t.satisfaction}</span>
                    <span className="font-[family-name:var(--font-hand)] text-xl font-bold text-[var(--color-emerald)]">
                      {item.satisfaction}
                      {locale === "fr" ? "\u00a0%" : "%"}
                    </span>
                  </div>
                  <div
                    role="meter"
                    aria-label={t.satisfaction}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={item.satisfaction}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--color-bg-subtle)]"
                  >
                    <motion.div
                      className="h-full rounded-full bg-[var(--color-emerald)]"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.satisfaction}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.9, ease: AE_EASE }}
                    />
                  </div>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {visibleTestimonials.length === 0 ? (
          <p role="status" className="mt-6 text-center text-sm text-[var(--color-text-muted)]">
            {t.emptyTestimonials}
          </p>
        ) : null}
        {hasExamples ? <p className="mt-4 text-xs text-[var(--color-text-muted)]">{t.exampleNote}</p> : null}

        <MotionReveal className="mt-16">
          <MotionItem variant="fade">
            <h2 className="font-[family-name:var(--font-hand)] text-4xl font-bold text-[var(--color-text)] sm:text-5xl">
              {t.projectsTitle}
            </h2>
          </MotionItem>
        </MotionReveal>
        <div className="mt-6">
          <ProjectFilters projects={projects} filter={filter} />
        </div>
      </div>
    </section>
  );
}
