import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { LeadStatusForm } from "@/components/admin/LeadStatusForm";
import {
  auditActionLabels,
  dateTimeFormat,
  leadPageLabels,
  leadStatusLabels,
  leadStatusTones,
  leadTypeLabels,
  localeLabels,
} from "@/components/admin/labels";
import { Badge, Card, PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { parsePublicPath } from "@/i18n/config";
import { formatNumber } from "@/lib/motion";
import { currencyLabels, formatMoney } from "@/lib/currency";
import { planCopy, serviceLabels, toolLabels, type PlanId } from "@/lib/pricing";
import { getLeadDetail } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";
import { recordIdSchema } from "@/server/schemas";

export const metadata: Metadata = { title: "Fiche lead" };

function ctaLabel(cta: string): string {
  if (cta === "pricing:calculator") return "Tarification : calculateur d'économies";
  if (cta.startsWith("pricing:")) {
    const plan = planCopy.fr[cta.slice("pricing:".length) as PlanId];
    return plan ? `Tarification : formule ${plan.name}` : cta;
  }
  if (cta === "nav:partenaire") return "Menu : devenir partenaire";
  return cta;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">{label}</dt>
      <dd className="mt-0.5 text-sm text-[var(--color-text)]">{children}</dd>
    </div>
  );
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-[var(--color-text-muted)]">{children}</span>;
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--color-text)]">{children}</h2>;
}

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminPage();
  const editable = canEdit(session);
  const id = recordIdSchema.safeParse((await params).id);
  if (!id.success) notFound();

  const lead = await getLeadDetail(id.data);
  if (!lead) notFound();

  const roi = lead.roiSnapshot;
  const proposal = lead.proposalSnapshot;
  const sourcePage = lead.sourcePath ? parsePublicPath(lead.sourcePath).internal : null;
  const timeline = [
    ...lead.history.map((entry) => ({
      id: entry.id,
      date: entry.createdAt,
      title: auditActionLabels[entry.action] ?? entry.action,
      detail: [
        entry.actor,
        entry.details.from && entry.details.to && entry.details.from !== entry.details.to
          ? `${leadStatusLabels[entry.details.from as keyof typeof leadStatusLabels] ?? entry.details.from} vers ${
              leadStatusLabels[entry.details.to as keyof typeof leadStatusLabels] ?? entry.details.to
            }`
          : null,
      ]
        .filter(Boolean)
        .join(" · "),
    })),
    { id: "created", date: lead.createdAt, title: "Demande reçue", detail: leadTypeLabels[lead.type] },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        annotation="fiche lead"
        title={
          <>
            {lead.name} <span className="hl hl-blue">{lead.company}</span>
          </>
        }
        description={`${leadTypeLabels[lead.type]} reçu le ${dateTimeFormat.format(lead.createdAt)}.`}
        actions={
          <>
            {editable ? (
              <a href={`/api/admin/leads/export?id=${lead.id}`} className={buttonStyles.secondary} download>
                <AdminIcon name="download" className="h-4 w-4" />
                Exporter la fiche (CSV)
              </a>
            ) : null}
            <Link href="/admin/leads" className={buttonStyles.secondary}>
              Retour aux leads
            </Link>
          </>
        }
      />

      {!editable ? <ReadOnlyNotice /> : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid content-start gap-6 lg:col-span-2">
          <Card as="section" className="p-6">
            <SectionTitle>Identité et coordonnées</SectionTitle>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Nom">{lead.name}</Field>
              <Field label="Entreprise">{lead.company}</Field>
              <Field label="Email">
                <a href={`mailto:${lead.email}`} className="font-medium text-[var(--color-blue)] hover:underline">
                  {lead.email}
                </a>
              </Field>
              <Field label="Téléphone">
                {lead.phone ? (
                  <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`} className="font-medium hover:underline">
                    {lead.phone}
                  </a>
                ) : (
                  <Muted>Non renseigné</Muted>
                )}
              </Field>
              <Field label="Type de demande">{leadTypeLabels[lead.type]}</Field>
              <Field label="Langue du site">{lead.locale ? (localeLabels[lead.locale] ?? lead.locale) : <Muted>Non renseignée</Muted>}</Field>
            </dl>
          </Card>

          <Card as="section" className="p-6">
            <SectionTitle>Demande</SectionTitle>
            <p className="mt-3 whitespace-pre-line rounded-2xl bg-[var(--color-bg-subtle)] p-4 text-sm leading-6 text-[var(--color-text)]">
              {lead.message || <Muted>Aucun message.</Muted>}
            </p>
          </Card>

          {proposal ? (
            <Card as="section" className="paper-grid p-6">
              <SectionTitle>Cadrage tarifaire joint</SectionTitle>
              <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Formule</dt>
                  <dd className="font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-odoo)]">
                    {proposal.planId ? planCopy.fr[proposal.planId].name : "Calculateur"}
                  </dd>
                  <dd className="text-xs text-[var(--color-text-muted)]">
                    {proposal.billing === "annual" ? "Engagement annuel" : "Engagement mensuel"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Prix indicatif HT / mois</dt>
                  <dd className="font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-blue)]">
                    {proposal.monthlyPrice !== null
                      ? formatMoney(proposal.monthlyPrice, proposal.currency, "fr")
                      : proposal.planId
                        ? "Après audit"
                        : "Non choisi"}
                  </dd>
                </div>
                <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
                  <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Économie estimée</dt>
                  <dd className="font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-emerald)]">
                    {proposal.savingsYearly !== null ? `${formatMoney(proposal.savingsYearly, proposal.currency, "fr")} / an` : "Non calculée"}
                  </dd>
                </div>
              </dl>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Devise">
                  {currencyLabels.fr[proposal.currency]}
                  {proposal.currency !== "EUR" ? (
                    <Muted>
                      {" "}
                      (1 € = {formatNumber(proposal.rate, proposal.currency === "MGA" ? 0 : 2)}, taux de référence du {proposal.rateDate})
                    </Muted>
                  ) : null}
                </Field>
                <Field label="Utilisateurs">
                  {formatNumber(proposal.users)} · coût horaire {formatMoney(proposal.hourlyCost, proposal.currency, "fr")}
                </Field>
                <Field label="Outils actuels">
                  {proposal.tools.length > 0 ? proposal.tools.map((id) => toolLabels.fr[id]).join(", ") : <Muted>Aucun</Muted>}
                </Field>
                <Field label="Services souhaités">
                  {proposal.services.length > 0 ? proposal.services.map((id) => serviceLabels.fr[id]).join(", ") : <Muted>Aucun</Muted>}
                </Field>
              </dl>
            </Card>
          ) : null}

          <Card as="section" className="paper-grid p-6">
            <SectionTitle>Estimation du simulateur ROI</SectionTitle>
            {roi ? (
              <>
                <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Collaborateurs</dt>
                    <dd className="font-[family-name:var(--font-hand)] text-3xl font-bold text-[var(--color-odoo)]">
                      {formatNumber(roi.collaborators)}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">
                      Heures manuelles / semaine
                    </dt>
                    <dd className="font-[family-name:var(--font-hand)] text-3xl font-bold text-[var(--color-blue)]">
                      {formatNumber(roi.hoursPerWeek)} h
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]">Économies estimées</dt>
                    <dd className="font-[family-name:var(--font-hand)] text-3xl font-bold text-[var(--color-emerald)]">
                      {formatNumber(roi.annualHoursSaved)} h / an
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-[var(--color-text-muted)]">
                  Calcul figé à l&apos;envoi : {formatNumber(roi.collaborators)} x {formatNumber(roi.hoursPerWeek)} h x{" "}
                  {roi.weeksPerYear} semaines x {Math.round(roi.coefficient * 100)} % d&apos;automatisation.
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                Aucune estimation jointe : le simulateur n&apos;a pas été utilisé avant l&apos;envoi, ou le visiteur l&apos;a retirée.
              </p>
            )}
          </Card>

          <Card as="section" className="p-6">
            <SectionTitle>Origine</SectionTitle>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Page source">
                {lead.sourcePath && sourcePage ? (
                  <a
                    href={lead.sourcePath}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--color-blue)] hover:underline"
                  >
                    {leadPageLabels[sourcePage] ?? sourcePage}
                    <span className="text-[var(--color-text-muted)]">({lead.sourcePath})</span>
                    <AdminIcon name="external" className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Muted>Non renseignée</Muted>
                )}
              </Field>
              <Field label="Bouton">{lead.sourceCta ? ctaLabel(lead.sourceCta) : <Muted>Formulaire standard</Muted>}</Field>
              <Field label="Consentement">Recueilli le {dateTimeFormat.format(lead.consentAt)}</Field>
              <Field label="Dernière mise à jour">{dateTimeFormat.format(lead.updatedAt)}</Field>
            </dl>
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card as="section" className="p-6">
            <div className="flex items-center justify-between gap-3">
              <SectionTitle>Suivi</SectionTitle>
              <Badge tone={leadStatusTones[lead.status]}>{leadStatusLabels[lead.status]}</Badge>
            </div>
            <div className="mt-4">
              {editable ? (
                <LeadStatusForm id={lead.id} status={lead.status} internalNotes={lead.internalNotes} rows={8} />
              ) : (
                <p className="whitespace-pre-line rounded-2xl bg-[var(--color-bg-subtle)] p-3 text-sm leading-6">
                  {lead.internalNotes || <Muted>Aucune note.</Muted>}
                </p>
              )}
            </div>
          </Card>

          <Card as="section" className="p-6">
            <SectionTitle>Historique</SectionTitle>
            <ol className="mt-4 space-y-4 border-l border-dashed border-[var(--color-border)] pl-4">
              {timeline.map((entry) => (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-[var(--color-odoo)] ring-4 ring-white"
                  />
                  <p className="text-sm font-semibold text-[var(--color-text)]">{entry.title}</p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {dateTimeFormat.format(entry.date)}
                    {entry.detail ? ` · ${entry.detail}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}
