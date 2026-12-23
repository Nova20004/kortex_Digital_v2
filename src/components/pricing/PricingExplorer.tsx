"use client";

import { LayoutGroup, motion } from "framer-motion";
import { useId, useMemo, useState } from "react";
import { Sticker } from "@/components/landing/Decor";
import { useLeadModal } from "@/components/landing/LeadModalProvider";
import { MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import { SPRING_CARD, SPRING_POP } from "@/lib/motion";
import {
  ANNUAL_DISCOUNT,
  buildProposalSummary,
  computeSavings,
  formatEuro,
  planCopy,
  planMonthlyPrice,
  plans,
  serviceLabels,
  services,
  toolLabels,
  tools,
  type Billing,
  type PlanId,
  type ServiceId,
  type ToolId,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";

const COPY = {
  fr: {
    billingLabel: "Rythme de facturation",
    monthly: "Mensuel",
    annual: "Annuel",
    annualBadge: `-${Math.round(ANNUAL_DISCOUNT * 100)} %`,
    from: "à partir de",
    perMonth: "HT / mois",
    onQuote: "Sur devis",
    annualNote: "engagement 12 mois",
    monthlyNote: "sans engagement",
    featured: "Le plus demandé",
    requestProposal: "Demander une proposition",
    indicative:
      "Tarifs indicatifs, hors taxes, donnés à titre d'exemple : chaque proposition est établie après un échange de cadrage. Aucun achat en ligne.",
    calcTitle: "Calculateur de réduction des coûts",
    calcIntro: "Sélectionnez vos outils actuels et les services envisagés : l'estimation se met à jour en direct.",
    toolsLegend: "Outils actuels à consolider",
    servicesLegend: "Services Kortex Digital envisagés",
    users: "Nombre d'utilisateurs",
    hourlyCost: "Coût horaire chargé",
    hourUnit: " €/h",
    current: "Coûts logiciels actuels",
    target: "Coût cible indicatif (Odoo + n8n)",
    licenceSavings: "Économie de licences",
    reduction: "Réduction des coûts logiciels",
    hours: "Temps récupéré",
    hoursUnit: " h / mois",
    timeValue: "Valeur du temps récupéré",
    total: "Gain total estimé",
    perMonthShort: "/ mois",
    perYear: "/ an",
    calcCta: "Demander une proposition avec ce résumé",
    calcNote: "Estimation indicative fondée sur des coûts moyens de marché ; elle ne constitue pas une offre.",
    empty: "Sélectionnez au moins un outil ou un service pour lancer l'estimation.",
  },
  en: {
    billingLabel: "Billing cycle",
    monthly: "Monthly",
    annual: "Annual",
    annualBadge: `-${Math.round(ANNUAL_DISCOUNT * 100)}%`,
    from: "from",
    perMonth: "excl. VAT / month",
    onQuote: "On quotation",
    annualNote: "12-month commitment",
    monthlyNote: "no commitment",
    featured: "Most requested",
    requestProposal: "Request a proposal",
    indicative:
      "Indicative prices, excluding VAT, given as examples: every proposal is drawn up after a scoping call. No online purchase.",
    calcTitle: "Cost reduction calculator",
    calcIntro: "Select your current tools and the services you are considering: the estimate updates live.",
    toolsLegend: "Current tools to consolidate",
    servicesLegend: "Kortex Digital services considered",
    users: "Number of users",
    hourlyCost: "Loaded hourly cost",
    hourUnit: " €/h",
    current: "Current software costs",
    target: "Indicative target cost (Odoo + n8n)",
    licenceSavings: "Licence savings",
    reduction: "Software cost reduction",
    hours: "Time recovered",
    hoursUnit: " h / month",
    timeValue: "Value of time recovered",
    total: "Estimated total gain",
    perMonthShort: "/ month",
    perYear: "/ year",
    calcCta: "Request a proposal with this summary",
    calcNote: "Indicative estimate based on average market costs; it does not constitute an offer.",
    empty: "Select at least one tool or service to run the estimate.",
  },
} satisfies Record<Locale, Record<string, string>>;

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function PricingExplorer() {
  const locale = useLocale();
  const t = COPY[locale];
  const { openModal } = useLeadModal();
  const baseId = useId();
  const [billing, setBilling] = useState<Billing>("annual");
  const [selectedTools, setSelectedTools] = useState<ToolId[]>(["crm", "invoicing", "ipaas"]);
  const [selectedServices, setSelectedServices] = useState<ServiceId[]>(["odoo", "automation"]);
  const [users, setUsers] = useState(10);
  const [hourlyCost, setHourlyCost] = useState(35);

  const input = useMemo(
    () => ({ tools: selectedTools, services: selectedServices, users, hourlyCost }),
    [selectedTools, selectedServices, users, hourlyCost],
  );
  const result = useMemo(() => computeSavings(input), [input]);
  const hasSelection = selectedTools.length > 0 || selectedServices.length > 0;
  const percent = locale === "fr" ? "\u00a0%" : "%";

  function requestProposal(planId?: PlanId) {
    const message = buildProposalSummary(locale, {
      planId,
      billing,
      input,
      result: hasSelection ? result : undefined,
    });
    openModal("DIAGNOSTIC", { message, source: planId ? `pricing:${planId}` : "pricing:calculator" });
  }

  return (
    <>
      <section className="px-4 pb-16" aria-labelledby={`${baseId}-plans`}>
        <div className="mx-auto max-w-6xl">
          <h2 id={`${baseId}-plans`} className="sr-only">
            {t.billingLabel}
          </h2>
          <LayoutGroup id="billing-toggle">
            <div
              role="radiogroup"
              aria-label={t.billingLabel}
              className="mx-auto flex w-fit items-center gap-1 rounded-full border border-[var(--color-border)] bg-white p-1 shadow-[var(--shadow-card)]"
            >
              {(["monthly", "annual"] as const).map((value) => {
                const active = billing === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setBilling(value)}
                    className={cn(
                      "relative inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                      active ? "text-white" : "text-[var(--color-text)] hover:text-[var(--color-odoo)]",
                    )}
                  >
                    {active ? (
                      <motion.span
                        layoutId="billing-pill"
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[var(--color-odoo)]"
                        transition={SPRING_CARD}
                      />
                    ) : null}
                    <span className="relative">{value === "monthly" ? t.monthly : t.annual}</span>
                    {value === "annual" ? (
                      <span
                        className={cn(
                          "relative rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                          active ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-900",
                        )}
                      >
                        {t.annualBadge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <MotionReveal as="ul" stagger={0.1} delay={100} className="mt-10 grid gap-6 lg:grid-cols-3">
            {plans.map((plan) => {
              const copy = planCopy[locale][plan.id];
              const price = planMonthlyPrice(plan, billing);
              return (
                <MotionItem
                  as="li"
                  key={plan.id}
                  variant="rise"
                  hover
                  className={cn(
                    "relative flex flex-col rounded-3xl border bg-white p-6 shadow-[var(--shadow-card)]",
                    plan.featured ? "border-[var(--color-odoo)]/50 ring-1 ring-[var(--color-odoo)]/20" : "border-[var(--color-border)]",
                  )}
                >
                  {plan.featured ? (
                    <Sticker tone="yellow" rotate="rotate-3" className="absolute -right-2 -top-3">
                      {t.featured}
                    </Sticker>
                  ) : null}
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">{copy.audience}</p>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)]">
                    {copy.name}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{copy.pitch}</p>
                  <div className="mt-5">
                    {price !== null ? (
                      <>
                        <p className="text-xs text-[var(--color-text-muted)]">{t.from}</p>
                        <p className="font-[family-name:var(--font-hand)] text-5xl font-bold leading-none text-[var(--color-odoo)]">
                          {formatEuro(price, locale)}
                        </p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {t.perMonth} · {billing === "annual" ? t.annualNote : t.monthlyNote}
                        </p>
                      </>
                    ) : (
                      <p className="font-[family-name:var(--font-hand)] text-5xl font-bold text-[var(--color-odoo)]">{t.onQuote}</p>
                    )}
                  </div>
                  <ul className="mt-5 flex-1 space-y-2 text-sm text-[var(--color-text)]">
                    {copy.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <svg viewBox="0 0 16 16" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-emerald)]">
                          <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <motion.button
                    type="button"
                    onClick={() => requestProposal(plan.id)}
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    transition={SPRING_POP}
                    className={cn(
                      "mt-6 inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition-colors",
                      plan.featured
                        ? "bg-[var(--color-odoo)] text-white shadow-[0_10px_24px_rgba(113,75,103,0.28)] hover:bg-[var(--color-odoo-dark)]"
                        : "border border-[var(--color-border)] bg-white text-[var(--color-odoo)] hover:border-[var(--color-odoo)]/40",
                    )}
                  >
                    {t.requestProposal}
                  </motion.button>
                </MotionItem>
              );
            })}
          </MotionReveal>
          <p className="mx-auto mt-6 max-w-3xl text-center text-xs leading-5 text-[var(--color-text-muted)]">{t.indicative}</p>
        </div>
      </section>

      <section id="calculateur" className="px-4 pb-20" aria-labelledby={`${baseId}-calc`}>
        <MotionReveal
          variant="scale"
          className="paper-grid mx-auto max-w-6xl rounded-[36px] border border-[var(--color-border)] p-6 shadow-[var(--shadow-card)] sm:p-10"
        >
          <h2 id={`${baseId}-calc`} className="font-[family-name:var(--font-hand)] text-4xl font-bold text-[var(--color-text)] sm:text-5xl">
            <span className="hl hl-blue">{t.calcTitle}</span>
          </h2>
          <p className="mt-3 max-w-2xl text-[var(--color-text-muted)]">{t.calcIntro}</p>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
            <div className="space-y-7">
              <fieldset>
                <legend className="text-sm font-semibold text-[var(--color-text)]">{t.toolsLegend}</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {tools.map((tool) => (
                    <ChoiceChip
                      key={tool.id}
                      checked={selectedTools.includes(tool.id)}
                      onChange={() => setSelectedTools((list) => toggle(list, tool.id))}
                      label={toolLabels[locale][tool.id]}
                    />
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold text-[var(--color-text)]">{t.servicesLegend}</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {services.map((service) => (
                    <ChoiceChip
                      key={service.id}
                      checked={selectedServices.includes(service.id)}
                      onChange={() => setSelectedServices((list) => toggle(list, service.id))}
                      label={serviceLabels[locale][service.id]}
                    />
                  ))}
                </div>
              </fieldset>
              <Slider id={`${baseId}-users`} label={t.users} unit="" min={1} max={200} value={users} onChange={setUsers} />
              <Slider
                id={`${baseId}-hourly`}
                label={t.hourlyCost}
                unit={t.hourUnit}
                min={15}
                max={120}
                value={hourlyCost}
                onChange={setHourlyCost}
              />
            </div>

            <div className="rounded-3xl border border-[var(--color-border)] bg-white p-6 shadow-[var(--shadow-card)]" aria-live="polite">
              {hasSelection ? (
                <>
                  <dl className="space-y-3 text-sm">
                    <ResultRow label={t.current} value={`${formatEuro(result.currentMonthly, locale)} ${t.perMonthShort}`} />
                    <ResultRow label={t.target} value={`${formatEuro(result.targetMonthly, locale)} ${t.perMonthShort}`} />
                    <ResultRow
                      label={t.licenceSavings}
                      value={`${formatEuro(result.licenceSavingsMonthly, locale)} ${t.perMonthShort}`}
                      accent="text-[var(--color-emerald)]"
                    />
                    <ResultRow label={t.reduction} value={`${result.licenceReductionPercent}${percent}`} accent="text-[var(--color-emerald)]" />
                    <ResultRow label={t.hours} value={`${result.hoursSavedMonthly}${t.hoursUnit}`} accent="text-[var(--color-blue)]" />
                    <ResultRow label={t.timeValue} value={`${formatEuro(result.timeValueMonthly, locale)} ${t.perMonthShort}`} />
                  </dl>
                  <div className="mt-5 border-t border-dashed border-[var(--color-border)] pt-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)]">{t.total}</p>
                    <p className="mt-1 font-[family-name:var(--font-hand)] text-5xl font-bold leading-none text-[var(--color-odoo)]">
                      <span className="hl hl-yellow">{formatEuro(result.totalSavingsYearly, locale)}</span>
                      <span className="ml-2 text-2xl text-[var(--color-text-muted)]">{t.perYear}</span>
                    </p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      {formatEuro(result.totalSavingsMonthly, locale)} {t.perMonthShort}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-sm text-[var(--color-text-muted)]">{t.empty}</p>
              )}
              <motion.button
                type="button"
                onClick={() => requestProposal()}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_POP}
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[var(--color-odoo)] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(113,75,103,0.28)] transition-colors hover:bg-[var(--color-odoo-dark)]"
              >
                {t.calcCta}
              </motion.button>
              <p className="mt-3 text-xs leading-5 text-[var(--color-text-muted)]">{t.calcNote}</p>
            </div>
          </div>
        </MotionReveal>
      </section>
    </>
  );
}

function ChoiceChip({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <label
      className={cn(
        "inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--color-blue)]",
        checked
          ? "border-[var(--color-odoo)]/50 bg-[#f6eef4] text-[var(--color-odoo)]"
          : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-odoo)]/40",
      )}
    >
      <input type="checkbox" className="sr-only" checked={checked} onChange={onChange} />
      <span
        aria-hidden="true"
        className={cn(
          "flex h-4 w-4 items-center justify-center rounded border",
          checked ? "border-[var(--color-odoo)] bg-[var(--color-odoo)] text-white" : "border-slate-300 bg-white",
        )}
      >
        {checked ? (
          <svg viewBox="0 0 16 16" className="h-3 w-3">
            <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : null}
      </span>
      {label}
    </label>
  );
}

function Slider({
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

function ResultRow({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-[var(--color-text-muted)]">{label}</dt>
      <dd className={cn("font-[family-name:var(--font-display)] font-bold text-[var(--color-text)]", accent)}>{value}</dd>
    </div>
  );
}
