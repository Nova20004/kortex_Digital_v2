"use client";

import { motion, useInView } from "framer-motion";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { HandArrow, HandNote } from "@/components/landing/Decor";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { AnimatedCounter, HighlightMark, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import { useLeadModal } from "@/components/landing/LeadModalProvider";
import type { RoiSettings } from "@/lib/content";
import { SPRING_CARD, SPRING_POP, VIEWPORT } from "@/lib/motion";
import { computeAnnualHoursSaved } from "@/lib/roi";

const HOURS_PER_FTE_WEEK = 35;

type RingNode = { label: string; icon: AppIconName; angle: number; target: "workflow" | "agent" };

type RoiCopy = {
  sources: RingNode[];
  workflowLabel: string;
  agentLabel: string;
  ringSources: string;
  ringAutomates: string;
  ringTruth: string;
  collaborators: (count: number) => string;
  kicker: ReactNode;
  title: string;
  highlight: string;
  intro: string;
  stepSources: string;
  stepAutomation: string;
  windowTitle: string;
  sliderCollaborators: string;
  sliderHours: string;
  hoursUnit: string;
  formulaTitle: string;
  formulaCollaborators: string;
  formulaHours: string;
  formulaWeeks: string;
  formulaAutomatable: string;
  percentSuffix: string;
  perYearSuffix: string;
  perMonth: string;
  perYear: string;
  equivalent: string;
  fteSuffix: string;
  potential: string;
  footnote: (hoursPerFte: number, weeks: number) => ReactNode;
};

const COPY = {
  fr: {
    sources: [
      { label: "Site web", icon: "website", angle: -90, target: "workflow" },
      { label: "E-mails", icon: "mail", angle: -18, target: "agent" },
      { label: "Tableurs", icon: "accounting", angle: 54, target: "agent" },
      { label: "WhatsApp", icon: "whatsapp", angle: 126, target: "workflow" },
      { label: "PDF fournisseurs", icon: "invoice", angle: 198, target: "workflow" },
    ],
    workflowLabel: "n8n / Make",
    agentLabel: "Agents IA",
    ringSources: "vos sources",
    ringAutomates: "automatise",
    ringTruth: "une seule vérité,",
    collaborators: (count) => `${count} collaborateur${count > 1 ? "s" : ""}`,
    kicker: <>Chiffrez avant d&rsquo;investir !</>,
    title: "Simulateur ROI",
    highlight: "ROI",
    intro:
      "Vos sources alimentent n8n, Make et les agents IA, qui écrivent directement dans Odoo. Réglez les curseurs : le temps récupéré se calcule en direct.",
    stepSources: "Sources",
    stepAutomation: "n8n / Make & Agents IA",
    windowTitle: "Kortex · Estimation du temps récupéré",
    sliderCollaborators: "Collaborateurs concernés",
    sliderHours: "Heures manuelles / semaine / personne",
    hoursUnit: " h",
    formulaTitle: "Formule",
    formulaCollaborators: "collaborateurs",
    formulaHours: "manuelles / sem.",
    formulaWeeks: "semaines",
    formulaAutomatable: "automatisables",
    percentSuffix: " %",
    perYearSuffix: " h / an",
    perMonth: "Par mois",
    perYear: "Par an",
    equivalent: "Équivalent",
    fteSuffix: " ETP",
    potential: "Potentiel exploité",
    footnote: (hoursPerFte, weeks) => (
      <>
        ETP calculé sur {hoursPerFte} h × {weeks} semaines. Estimation indicative, affinée pendant l&rsquo;audit.
      </>
    ),
  },
  en: {
    sources: [
      { label: "Website", icon: "website", angle: -90, target: "workflow" },
      { label: "Emails", icon: "mail", angle: -18, target: "agent" },
      { label: "Spreadsheets", icon: "accounting", angle: 54, target: "agent" },
      { label: "WhatsApp", icon: "whatsapp", angle: 126, target: "workflow" },
      { label: "Supplier PDFs", icon: "invoice", angle: 198, target: "workflow" },
    ],
    workflowLabel: "n8n / Make",
    agentLabel: "AI agents",
    ringSources: "your sources",
    ringAutomates: "automates",
    ringTruth: "a single source of truth,",
    collaborators: (count) => `${count} team member${count > 1 ? "s" : ""}`,
    kicker: <>Run the numbers before you invest!</>,
    title: "ROI Simulator",
    highlight: "ROI",
    intro:
      "Your sources feed n8n, Make and AI agents, which write straight into Odoo. Move the sliders: the time you get back is calculated live.",
    stepSources: "Sources",
    stepAutomation: "n8n / Make & AI agents",
    windowTitle: "Kortex · Time saved estimate",
    sliderCollaborators: "Team members involved",
    sliderHours: "Manual hours / week / person",
    hoursUnit: " h",
    formulaTitle: "Formula",
    formulaCollaborators: "team members",
    formulaHours: "manual / wk",
    formulaWeeks: "weeks",
    formulaAutomatable: "automatable",
    percentSuffix: "%",
    perYearSuffix: " h / yr",
    perMonth: "Per month",
    perYear: "Per year",
    equivalent: "Equivalent",
    fteSuffix: " FTE",
    potential: "Potential captured",
    footnote: (hoursPerFte, weeks) => (
      <>
        FTE based on {hoursPerFte} h × {weeks} weeks. Indicative estimate, refined during the audit.
      </>
    ),
  },
} satisfies Record<Locale, RoiCopy>;

const OUTER = 40;
const MIDDLE = 25;
const automations = {
  workflow: { icon: "workflow" as AppIconName, angle: 180, ring: "ring-blue-200", text: "text-[var(--color-blue)]" },
  agent: { icon: "agent" as AppIconName, angle: 0, ring: "ring-emerald-200", text: "text-[var(--color-emerald)]" },
};

function polar(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return {
    x: Number((50 + radius * Math.cos(rad)).toFixed(3)),
    y: Number((50 + radius * Math.sin(rad)).toFixed(3)),
  };
}

function ArchitectureRing({ collaborators, t }: { collaborators: number; t: RoiCopy }) {
  const sources = t.sources;
  const labels = { workflow: t.workflowLabel, agent: t.agentLabel };
  const workflow = polar(automations.workflow.angle, MIDDLE);
  const agent = polar(automations.agent.angle, MIDDLE);
  const middles = { workflow, agent };

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <circle cx="50" cy="50" r={OUTER + 7} fill="none" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        <circle cx="50" cy="50" r={OUTER} fill="none" stroke="#E2E8F0" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        <circle cx="50" cy="50" r={MIDDLE} fill="none" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        <circle cx="50" cy="50" r="15" fill="#F1F5F9" />
        {sources.map((source) => {
          const from = polar(source.angle, OUTER);
          const to = middles[source.target];
          return (
            <line
              key={source.label}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={source.target === "workflow" ? "#3B82F6" : "#10B981"}
              strokeOpacity="0.55"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
              className="flow-line"
            />
          );
        })}
        {[workflow, agent].map((point, index) => (
          <line
            key={index}
            x1={point.x}
            y1={point.y}
            x2="50"
            y2="50"
            stroke="#714B67"
            strokeOpacity="0.6"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            className="flow-line"
          />
        ))}
      </svg>

      {sources.map((source) => {
        const point = polar(source.angle, OUTER);
        return (
          <div
            key={source.label}
            className="absolute flex w-24 -translate-x-1/2 -translate-y-[22px] flex-col items-center gap-1"
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-white text-[#0f172a] shadow-[0_6px_14px_rgba(15,23,42,0.08)]">
              <AppIcon name={source.icon} className="h-6 w-6" />
            </span>
            <span className="rounded bg-white/80 px-1 text-[11px] font-semibold text-slate-700">{source.label}</span>
          </div>
        );
      })}

      {(Object.keys(automations) as (keyof typeof automations)[]).map((key) => {
        const node = automations[key];
        const point = middles[key];
        return (
          <div
            key={key}
            className="absolute flex -translate-x-1/2 -translate-y-[28px] flex-col items-center gap-1"
            style={{ left: `${point.x}%`, top: `${point.y}%` }}
          >
            <span
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-white ring-4 ${node.ring} ${node.text} shadow-[0_10px_24px_rgba(15,23,42,0.12)]`}
            >
              <AppIcon name={node.icon} className="h-7 w-7" />
            </span>
            <span className="whitespace-nowrap rounded bg-white/80 px-1 text-xs font-bold text-[var(--color-text)]">{labels[key]}</span>
          </div>
        );
      })}

      <div className="absolute left-1/2 top-1/2 flex h-[22%] w-[22%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full bg-white text-center shadow-[0_14px_30px_rgba(113,75,103,0.22)] ring-1 ring-[var(--color-border)]">
        <span className="absolute -right-0.5 top-1 flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--color-emerald)] opacity-60 motion-safe:animate-ping" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-[var(--color-emerald)]" />
        </span>
        <span className="font-[family-name:var(--font-display)] text-[11px] font-extrabold leading-tight text-[var(--color-odoo)] sm:text-sm">
          Odoo
          <br />
          ERP
        </span>
      </div>

      <HandNote className="absolute left-0 top-1 text-base text-[var(--color-text-muted)]">{t.ringSources}</HandNote>
      <HandNote className="absolute bottom-[30%] left-[28%] text-base text-[var(--color-blue)]">{t.ringAutomates}</HandNote>
      <div className="absolute right-0 top-0 flex flex-col items-end text-right text-[var(--color-odoo)]">
        <HandNote className="text-base">
          {t.ringTruth}
          <br />
          {t.collaborators(collaborators)}
        </HandNote>
        <HandArrow variant="down" className="mr-10 h-9 w-6 rotate-[35deg]" />
      </div>
    </div>
  );
}

export function RoiSimulator({ roi }: { roi: RoiSettings }) {
  const locale = useLocale();
  const t = COPY[locale];
  const [collaborators, setCollaborators] = useState(roi.defaultCollaborators);
  const [hoursPerWeek, setHoursPerWeek] = useState(roi.defaultHoursPerWeek);
  const { reportRoi } = useLeadModal();

  const hoursSaved = useMemo(
    () =>
      computeAnnualHoursSaved({
        collaborators,
        hoursPerWeek,
        weeksPerYear: roi.weeksPerYear,
        coefficient: roi.coefficient,
      }),
    [collaborators, hoursPerWeek, roi.coefficient, roi.weeksPerYear],
  );

  const coefficientPercent = Math.round(roi.coefficient * 100);
  const monthly = Math.round(hoursSaved / 12);
  const fte = hoursSaved / (HOURS_PER_FTE_WEEK * roi.weeksPerYear);
  const maxHours = computeAnnualHoursSaved({
    collaborators: roi.maxCollaborators,
    hoursPerWeek: roi.maxHoursPerWeek,
    weeksPerYear: roi.weeksPerYear,
    coefficient: roi.coefficient,
  });
  const share = maxHours > 0 ? Math.min(1, hoursSaved / maxHours) : 0;

  const formula = [
    { value: String(collaborators), label: t.formulaCollaborators },
    { value: `${hoursPerWeek}${t.hoursUnit}`, label: t.formulaHours },
    { value: String(roi.weeksPerYear), label: t.formulaWeeks },
    { value: `${coefficientPercent}${t.percentSuffix}`, label: t.formulaAutomatable },
  ];

  return (
    <section id="simulateur" className="px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="flex items-center justify-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#0f172a] bg-emerald-300 text-[#0f172a] shadow-[3px_3px_0_#0f172a]">
            <AppIcon name="reporting" className="h-5 w-5" />
          </span>
          <HandNote className="text-2xl text-[var(--color-emerald)]">{t.kicker}</HandNote>
        </p>
        <div className="mt-3">
          <SectionHeading title={t.title} highlight={t.highlight} tone="yellow" />
        </div>
        <p className="mx-auto mt-4 max-w-2xl text-center text-[var(--color-text-muted)]">{t.intro}</p>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
          <div>
            <MotionReveal variant="scale">
              <ArchitectureRing collaborators={collaborators} t={t} />
            </MotionReveal>
            <ol className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-700">
              <li className="rounded-full border border-[var(--color-border)] bg-white px-3 py-1">{t.stepSources}</li>
              <li aria-hidden="true" className="text-slate-400">→</li>
              <li className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-blue-800">{t.stepAutomation}</li>
              <li aria-hidden="true" className="text-slate-400">→</li>
              <li className="rounded-full border border-[var(--color-odoo)]/30 bg-[#f6eef4] px-3 py-1 text-[var(--color-odoo)]">Odoo ERP</li>
            </ol>
          </div>

          <div className="overflow-hidden rounded-[28px] border border-[var(--color-border)] bg-white shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
            <div className="flex items-center gap-1.5 border-b border-[var(--color-border)] bg-slate-50 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-300" aria-hidden="true" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" aria-hidden="true" />
              <span className="ml-2 text-xs font-medium text-[var(--color-text-muted)]">{t.windowTitle}</span>
            </div>

            <div className="space-y-6 p-6 sm:p-8">
              <SliderField
                id="collaborators"
                label={t.sliderCollaborators}
                unit=""
                min={roi.minCollaborators}
                max={roi.maxCollaborators}
                value={collaborators}
                onChange={(value) => {
                  setCollaborators(value);
                  reportRoi({ collaborators: value, hoursPerWeek });
                }}
              />
              <SliderField
                id="hours"
                label={t.sliderHours}
                unit={t.hoursUnit}
                min={roi.minHoursPerWeek}
                max={roi.maxHoursPerWeek}
                value={hoursPerWeek}
                onChange={(value) => {
                  setHoursPerWeek(value);
                  reportRoi({ collaborators, hoursPerWeek: value });
                }}
              />

              <div className="rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--color-text-muted)]">{t.formulaTitle}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-3">
                  {formula.map((item, index) => (
                    <span key={item.label} className="flex items-center gap-2">
                      {index > 0 ? (
                        <span aria-hidden="true" className="text-sm font-bold text-slate-400">
                          ×
                        </span>
                      ) : null}
                      <span className="flex flex-col items-center rounded-xl border border-[var(--color-border)] bg-white px-2.5 py-1.5 leading-tight">
                        <motion.span
                          key={item.value}
                          initial={{ y: -6, opacity: 0.4, scale: 1.12 }}
                          animate={{ y: 0, opacity: 1, scale: 1 }}
                          transition={SPRING_POP}
                          className="font-[family-name:var(--font-display)] text-sm font-bold text-[var(--color-text)]"
                        >
                          {item.value}
                        </motion.span>
                        <span className="text-[10px] text-[var(--color-text-muted)]">{item.label}</span>
                      </span>
                    </span>
                  ))}
                  <span aria-hidden="true" className="text-sm font-bold text-slate-400">
                    =
                  </span>
                  <span className="rounded-xl bg-[var(--color-odoo)] px-3 py-2 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                    <AnimatedCounter value={hoursSaved} suffix={t.perYearSuffix} duration={0.8} />
                  </span>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-3" aria-live="polite">
                <SummaryTile label={t.perMonth} value={monthly} suffix={t.hoursUnit} tone="text-[var(--color-blue)]" />
                <SummaryTile label={t.perYear} value={hoursSaved} suffix={t.hoursUnit} tone="text-[var(--color-odoo)]" highlight />
                <SummaryTile label={t.equivalent} value={fte} decimals={1} suffix={t.fteSuffix} tone="text-[var(--color-emerald)]" />
              </dl>
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--color-text-muted)]">
                  <span>{t.potential}</span>
                  <AnimatedCounter value={Math.round(share * 100)} suffix={t.percentSuffix} duration={0.8} className="text-[var(--color-odoo)]" />
                </div>
                <Gauge value={share} />
              </div>
              <p className="text-xs leading-5 text-[var(--color-text-muted)]">{t.footnote(HOURS_PER_FTE_WEEK, roi.weeksPerYear)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Gauge({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, VIEWPORT);
  return (
    <div ref={ref} className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
      <motion.div
        className="h-full origin-left rounded-full bg-gradient-to-r from-[var(--color-blue)] via-[var(--color-odoo)] to-[var(--color-emerald)]"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: inView ? value : 0 }}
        transition={SPRING_CARD}
      />
    </div>
  );
}

function SummaryTile({
  label,
  value,
  decimals = 0,
  suffix,
  tone,
  highlight = false,
}: {
  label: string;
  value: number;
  decimals?: number;
  suffix: string;
  tone: string;
  highlight?: boolean;
}) {
  const counter = <AnimatedCounter value={value} decimals={decimals} suffix={suffix} duration={0.9} />;
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={SPRING_CARD}
      className={`rounded-2xl border px-3 py-3 text-center ${
        highlight ? "border-[var(--color-odoo)]/30 bg-[#fbf6fa]" : "border-[var(--color-border)] bg-white"
      }`}
    >
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">{label}</dt>
      <dd className={`mt-1 whitespace-nowrap font-[family-name:var(--font-hand)] text-2xl font-bold sm:text-3xl ${tone}`}>
        {highlight ? <HighlightMark delay={0.5}>{counter}</HighlightMark> : counter}
      </dd>
    </motion.div>
  );
}

function SliderField({
  id,
  label,
  unit,
  min,
  max,
  value,
  onChange,
}: {
  id: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-[var(--color-text)]">
          {label}
        </label>
        <span className="min-w-12 rounded-lg bg-[#f6eef4] px-2 py-0.5 text-center font-[family-name:var(--font-display)] text-sm font-bold text-[var(--color-odoo)]">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-[var(--color-odoo)]"
      />
      <div className="mt-1 flex justify-between text-[11px] text-[var(--color-text-muted)]">
        <span>
          {min}
          {unit}
        </span>
        <span>
          {max}
          {unit}
        </span>
      </div>
    </div>
  );
}
