"use client";

import { AnimatePresence, LayoutGroup, motion, type Variants } from "framer-motion";
import Image from "next/image";
import { useMemo, useState } from "react";
import { AE_EASE, AE_SNAP, SPRING_CARD, SPRING_POP } from "@/lib/motion";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { Sticker } from "@/components/landing/Decor";
import { ProjectPreview } from "@/components/landing/ProjectPreview";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import type { LandingProject, ProjectCategory } from "@/lib/content";
import { filterProjects, type ProjectFilter as Filter } from "@/lib/project-filters";

type StackItem = { label: string; icon: AppIconName };

const COPY = {
  fr: {
    filters: [
      { id: "ALL", label: "Tous" },
      { id: "ODOO", label: "Odoo ERP" },
      { id: "N8N", label: "n8n & Agents IA" },
    ],
    stacks: {
      ODOO: [
        { label: "Ventes", icon: "sales" },
        { label: "Inventaire", icon: "stock" },
        { label: "Facturation", icon: "invoice" },
      ],
      N8N: [
        { label: "n8n", icon: "workflow" },
        { label: "Agent IA", icon: "agent" },
        { label: "Odoo API", icon: "crm" },
      ],
      AI: [
        { label: "Agent IA", icon: "agent" },
        { label: "n8n", icon: "workflow" },
        { label: "Odoo API", icon: "crm" },
      ],
    },
    filtersLabel: "Filtrer les cas clients",
    coverAlt: (title: string) => `Illustration du cas ${title}`,
    odooBadge: "Odoo ERP",
    automationBadge: "n8n & Agents IA",
    stackLabel: "Briques utilisées",
    empty: "Aucun cas client publié dans cette catégorie pour le moment.",
  },
  en: {
    filters: [
      { id: "ALL", label: "All" },
      { id: "ODOO", label: "Odoo ERP" },
      { id: "N8N", label: "n8n & AI agents" },
    ],
    stacks: {
      ODOO: [
        { label: "Sales", icon: "sales" },
        { label: "Inventory", icon: "stock" },
        { label: "Invoicing", icon: "invoice" },
      ],
      N8N: [
        { label: "n8n", icon: "workflow" },
        { label: "AI agent", icon: "agent" },
        { label: "Odoo API", icon: "crm" },
      ],
      AI: [
        { label: "AI agent", icon: "agent" },
        { label: "n8n", icon: "workflow" },
        { label: "Odoo API", icon: "crm" },
      ],
    },
    filtersLabel: "Filter case studies",
    coverAlt: (title: string) => `Illustration of the ${title} case study`,
    odooBadge: "Odoo ERP",
    automationBadge: "n8n & AI agents",
    stackLabel: "Building blocks used",
    empty: "No case study published in this category yet.",
  },
} satisfies Record<
  Locale,
  {
    filters: { id: Filter; label: string }[];
    stacks: Record<ProjectCategory, StackItem[]>;
    filtersLabel: string;
    coverAlt: (title: string) => string;
    odooBadge: string;
    automationBadge: string;
    stackLabel: string;
    empty: string;
  }
>;

const cardMotion: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: { ...SPRING_CARD, opacity: { duration: 0.4, ease: AE_EASE } } },
  exit: { opacity: 0, scale: 0.94, y: 12, transition: { duration: 0.22, ease: AE_SNAP } },
  hover: { y: -6, transition: SPRING_CARD },
};

const previewZoom: Variants = {
  show: { scale: 1, transition: { duration: 0.6, ease: AE_EASE } },
  hover: { scale: 1.035, transition: { duration: 0.6, ease: AE_EASE } },
};

const PLACEHOLDER_PREFIX = "/images/projects/";

type ProjectFiltersProps = {
  projects: LandingProject[];
  /** Mode contrôlé : filtre piloté par le parent (les pastilles internes sont alors masquées). */
  filter?: Filter;
};

export function ProjectFilters({ projects, filter: controlled }: ProjectFiltersProps) {
  const locale = useLocale();
  const t = COPY[locale];
  const [internal, setFilter] = useState<Filter>("ALL");
  const filter = controlled ?? internal;

  const visible = useMemo(() => filterProjects(projects, filter), [filter, projects]);

  return (
    <div>
      {controlled === undefined ? (
      <LayoutGroup id="project-filters">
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
                    layoutId="project-filter-pill"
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
      ) : null}

      <motion.ul layout className={`${controlled === undefined ? "mt-10" : ""} grid gap-6 md:grid-cols-2`}>
        <AnimatePresence mode="popLayout" initial={false}>
        {visible.map((project, index) => (
          <motion.li
            layout
            key={project.id}
            variants={cardMotion}
            initial="hidden"
            animate="show"
            exit="exit"
            whileHover="hover"
            data-project-id={project.id}
            className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]"
          >
            <div className="relative overflow-hidden border-b border-[var(--color-border)]">
              <motion.div variants={previewZoom} className="origin-bottom">
                {project.coverImage.startsWith(PLACEHOLDER_PREFIX) ? (
                  <ProjectPreview project={project} locale={locale} />
                ) : (
                  <Image
                    src={project.coverImage}
                    alt={t.coverAlt(project.title)}
                    width={960}
                    height={600}
                    className="h-60 w-full object-cover"
                  />
                )}
              </motion.div>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <Sticker
                tone={project.category === "ODOO" ? "violet" : "blue"}
                rotate={index % 2 === 0 ? "-rotate-2" : "rotate-2"}
                className="mb-3 self-start"
              >
                {project.category === "ODOO" ? t.odooBadge : t.automationBadge}
              </Sticker>
              <h3 className="font-[family-name:var(--font-display)] text-xl font-bold">{project.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{project.excerpt}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label={t.stackLabel}>
                {t.stacks[project.category].map((item) => (
                  <li
                    key={item.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-subtle)] px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    <AppIcon name={item.icon} className="h-3.5 w-3.5" />
                    {item.label}
                  </li>
                ))}
              </ul>
              <dl className="mt-auto grid grid-cols-2 gap-3 pt-5">
                {project.metrics.map((metric) => (
                  <div key={metric.label} className="rounded-2xl border border-dashed border-[var(--color-border)] px-3 py-2">
                    <dt className="text-xs text-[var(--color-text-muted)]">{metric.label}</dt>
                    <dd className="font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-odoo)]">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </motion.li>
        ))}
        </AnimatePresence>
      </motion.ul>
      {visible.length === 0 ? (
        <p role="status" className="mt-6 text-center text-sm text-[var(--color-text-muted)]">
          {t.empty}
        </p>
      ) : null}
    </div>
  );
}
