import type { Locale } from "@/i18n/config";
import { conversionNotice, currencyLabels, formatMoney } from "@/lib/currency";
import type { IntentCopy } from "@/lib/lead-intent";
import { formatNumber } from "@/lib/motion";
import {
  buildProposalSnapshot,
  formatPlanPrice,
  planCopy,
  plans,
  type ProposalInput,
  serviceLabels,
} from "@/lib/pricing";

const COPY = {
  fr: {
    eyebrow: "votre cadrage",
    plan: "Formule",
    noPlan: "À définir ensemble",
    noPlanHint: "Nous recommandons la formule adaptée après l'échange de cadrage.",
    annual: "engagement annuel",
    monthly: "engagement mensuel",
    currency: "Devise",
    gains: "Gains estimés",
    perMonth: "/ mois",
    perYear: "/ an",
    hours: (value: string) => `${value} h récupérées par mois`,
    scope: "Périmètre inclus",
    framing: "Cadrage",
  },
  en: {
    eyebrow: "your scope",
    plan: "Plan",
    noPlan: "To be defined together",
    noPlanHint: "We recommend the right plan after the scoping call.",
    annual: "annual commitment",
    monthly: "monthly commitment",
    currency: "Currency",
    gains: "Estimated gains",
    perMonth: "/ month",
    perYear: "/ year",
    hours: (value: string) => `${value} h recovered per month`,
    scope: "Included scope",
    framing: "Framework",
  },
} as const;

const label = "text-[11px] font-semibold uppercase tracking-wide text-[var(--color-text-muted)]";

/** Colonne gauche de la modale « Demander une proposition » : rappel du cadrage tarifaire choisi. */
export function ProposalAside({
  copy,
  proposal,
  locale,
}: {
  copy: IntentCopy;
  proposal: ProposalInput | null;
  locale: Locale;
}) {
  const t = COPY[locale];
  const { headline } = copy;
  const snapshot = proposal ? buildProposalSnapshot(proposal) : null;
  const plan = snapshot?.planId ? plans.find((item) => item.id === snapshot.planId) : undefined;
  const scope = plan
    ? planCopy[locale][plan.id].features.slice(0, 4)
    : (snapshot?.services ?? []).map((id) => serviceLabels[locale][id]);
  const notice = snapshot ? conversionNotice(snapshot.currency, locale) : null;

  return (
    <aside className="paper-grid flex flex-col gap-5 border-b border-[var(--color-border)] p-7 sm:p-9 lg:col-span-6 lg:max-h-[92vh] lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div>
        <p className="font-[family-name:var(--font-hand)] text-xl text-[var(--color-odoo)]">{t.eyebrow}</p>
        <h3 className="isolate mt-1 font-[family-name:var(--font-hand)] text-[34px] font-bold leading-[1.05] text-[var(--color-text)] sm:text-[38px]">
          {headline.before}
          <span className="relative inline-block px-1">
            <span aria-hidden="true" className="absolute inset-x-0 bottom-1 -z-10 h-4 -rotate-1 rounded-sm bg-[#FDE68A]" />
            {headline.highlight}
          </span>
          {headline.after}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
          <strong className="font-semibold text-[var(--color-text)]">{copy.introStrong}</strong> {copy.introText}
        </p>
      </div>

      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
          <dt className={label}>{t.plan}</dt>
          {plan && snapshot ? (
            <>
              <dd className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-odoo)]">
                {planCopy[locale][plan.id].name}
              </dd>
              <dd className="text-xs text-[var(--color-text-muted)]">
                {formatPlanPrice(plan, snapshot.billing, snapshot.currency, locale)}
                {plan.monthlyFrom !== null ? ` · ${snapshot.billing === "annual" ? t.annual : t.monthly}` : ""}
              </dd>
            </>
          ) : (
            <>
              <dd className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-odoo)]">{t.noPlan}</dd>
              <dd className="text-xs text-[var(--color-text-muted)]">{t.noPlanHint}</dd>
            </>
          )}
        </div>
        <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
          <dt className={label}>{t.currency}</dt>
          <dd className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-bold text-[var(--color-blue)]">
            {currencyLabels[locale][snapshot?.currency ?? "EUR"]}
          </dd>
          {notice ? <dd className="text-[11px] leading-snug text-[var(--color-text-muted)]">{notice}</dd> : null}
        </div>
        {snapshot && snapshot.savingsMonthly !== null && snapshot.savingsYearly !== null ? (
          <div className="rounded-2xl border border-[var(--color-emerald)]/40 bg-emerald-50/70 px-4 py-3 sm:col-span-2">
            <dt className={label}>{t.gains}</dt>
            <dd className="mt-0.5 font-[family-name:var(--font-hand)] text-3xl font-bold leading-none text-[var(--color-emerald)]">
              {formatMoney(snapshot.savingsMonthly, snapshot.currency, locale)} {t.perMonth}
            </dd>
            <dd className="mt-1 text-xs text-[var(--color-text-muted)]">
              {formatMoney(snapshot.savingsYearly, snapshot.currency, locale)} {t.perYear}
              {snapshot.hoursSavedMonthly ? ` · ${t.hours(formatNumber(snapshot.hoursSavedMonthly, 0, locale))}` : ""}
            </dd>
          </div>
        ) : null}
      </dl>

      {scope.length > 0 ? (
        <div>
          <p className={label}>{t.scope}</p>
          <ul className="mt-2 grid gap-1.5 text-sm text-[var(--color-text)]">
            {scope.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-emerald)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-auto rounded-2xl border border-dashed border-[var(--color-odoo)]/40 bg-white/90 p-4">
        <p className={label}>{t.framing}</p>
        <ul className="mt-2 space-y-1.5 text-xs font-medium text-slate-700">
          {copy.bullets.map((bullet) => (
            <li key={bullet}>• {bullet}</li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
