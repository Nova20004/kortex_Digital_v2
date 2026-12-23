import type { Metadata } from "next";
import Link from "next/link";
import {
  auditActionLabels,
  dateTimeFormat,
  leadStatusLabels,
  leadStatusTones,
  leadTypeLabels,
} from "@/components/admin/labels";
import { Badge, Card, EmptyState, PageHeader } from "@/components/admin/ui";
import { AnimatedCounter, MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import { localePath } from "@/i18n/config";
import { getDashboardStats } from "@/server/admin-data";
import { requireAdminPage } from "@/server/admin-guard";

export const metadata: Metadata = { title: "Tableau de bord" };

const pipelineColors = {
  NEW: "bg-[var(--color-blue)]",
  CONTACTED: "bg-amber-400",
  QUALIFIED: "bg-[var(--color-emerald)]",
  ARCHIVED: "bg-slate-300",
} as const;

const pageLabels = {
  "/": "Accueil",
  "/cas-clients": "Cas clients",
  "/tarification": "Tarification",
} as const;

export default async function AdminDashboardPage() {
  const session = await requireAdminPage();
  const stats = await getDashboardStats();
  const pipelineTotal = Object.values(stats.pipeline).reduce((sum, value) => sum + value, 0);
  const firstName = session.name.split(" ")[0] || session.name;
  const maxPageViews = Math.max(1, ...stats.analytics.byPage.map((row) => row.fr + row.en));
  const maxProjectViews = Math.max(1, ...stats.analytics.topProjects.map((row) => row.views));

  const kpis = [
    {
      label: `Leads sur ${stats.periodDays} jours`,
      value: stats.leads.total,
      detail: `${stats.leads.diagnostic} diagnostic${stats.leads.diagnostic > 1 ? "s" : ""} · ${stats.leads.audit} audit${stats.leads.audit > 1 ? "s" : ""}`,
      accent: "bg-[var(--color-blue)]",
    },
    {
      label: "Taux de conversion",
      value: Math.round(stats.leads.conversionRate * 1000) / 10,
      decimals: 1,
      suffix: " %",
      detail: `${stats.leads.qualified} lead${stats.leads.qualified > 1 ? "s" : ""} qualifié${stats.leads.qualified > 1 ? "s" : ""} sur la période`,
      accent: "bg-[var(--color-emerald)]",
    },
    {
      label: "Projets publiés",
      value: stats.projects.published,
      detail: `${stats.projects.draft} brouillon${stats.projects.draft > 1 ? "s" : ""} en préparation`,
      accent: "bg-[var(--color-odoo)]",
    },
    {
      label: "Interactions simulateur",
      value: stats.analytics.simulator,
      detail: `${stats.analytics.pageViews} visite${stats.analytics.pageViews > 1 ? "s" : ""} mesurée${stats.analytics.pageViews > 1 ? "s" : ""} sur ${stats.periodDays} jours`,
      accent: "bg-amber-400",
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        annotation={`Bonjour ${firstName},`}
        title={
          <>
            Tableau de <span className="hl hl-yellow">bord</span>
          </>
        }
        description="Vue d'ensemble des demandes entrantes, de la conversion et des contenus publiés."
      />

      <MotionReveal as="ul" stagger={0.08} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <MotionItem
            as="li"
            key={kpi.label}
            hover
            className="relative overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]"
          >
            <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 ${kpi.accent}`} />
            <p className="text-sm font-semibold text-[var(--color-text-muted)]">{kpi.label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight text-[var(--color-text)]">
              <AnimatedCounter value={kpi.value} decimals={kpi.decimals ?? 0} suffix={kpi.suffix ?? ""} />
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">{kpi.detail}</p>
          </MotionItem>
        ))}
      </MotionReveal>

      <Card className="p-6" labelledBy="audience-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="audience-title" className="font-[family-name:var(--font-display)] text-lg font-bold">
              Audience sur {stats.periodDays} jours
            </h2>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
              Visiteurs ayant accepté la mesure d&apos;audience uniquement · une vue par session et par page.
            </p>
          </div>
          <p className="text-sm text-[var(--color-text-muted)]">
            <span className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)]">
              {stats.analytics.pageViews}
            </span>{" "}
            vues de pages ·{" "}
            <span className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--color-text)]">
              {stats.analytics.projectViews}
            </span>{" "}
            vues de projets
          </p>
        </div>
        <div className="mt-5 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-bold text-[var(--color-text)]">Vues par page et par langue</h3>
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-[var(--color-text-muted)]">
                  <th scope="col" className="pb-2 font-semibold">Page</th>
                  <th scope="col" className="pb-2 text-right font-semibold">FR</th>
                  <th scope="col" className="pb-2 text-right font-semibold">EN</th>
                  <th scope="col" className="pb-2 pl-4 font-semibold">
                    <span className="sr-only">Répartition</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {stats.analytics.byPage.map((row) => (
                  <tr key={row.page}>
                    <th scope="row" className="py-2.5 text-left font-semibold">
                      <a
                        href={localePath("fr", row.page)}
                        target="_blank"
                        rel="noopener"
                        className="hover:text-[var(--color-odoo)]"
                      >
                        {pageLabels[row.page]}
                      </a>
                    </th>
                    <td className="py-2.5 text-right tabular-nums">{row.fr}</td>
                    <td className="py-2.5 text-right tabular-nums">{row.en}</td>
                    <td className="w-2/5 py-2.5 pl-4">
                      <span aria-hidden="true" className="flex h-2 overflow-hidden rounded-full bg-slate-100">
                        <span className="bg-[var(--color-odoo)]" style={{ width: `${(row.fr / maxPageViews) * 100}%` }} />
                        <span className="bg-[var(--color-blue)]" style={{ width: `${(row.en / maxPageViews) * 100}%` }} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 flex items-center gap-4 text-[11px] text-[var(--color-text-muted)]" aria-hidden="true">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--color-odoo)]" /> FR
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--color-blue)]" /> EN
              </span>
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--color-text)]">Projets les plus vus</h3>
            {stats.analytics.topProjects.length === 0 ? (
              <p className="mt-3 text-sm text-[var(--color-text-muted)]">
                Aucune vue de projet mesurée sur la période (carte visible au moins une seconde).
              </p>
            ) : (
              <ol className="mt-3 space-y-3">
                {stats.analytics.topProjects.map((project) => (
                  <li key={project.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <Link href={`/admin/projects/${project.id}`} className="truncate font-semibold hover:text-[var(--color-odoo)]">
                        {project.title}
                      </Link>
                      <span className="shrink-0 tabular-nums text-[var(--color-text-muted)]">
                        {project.views} vue{project.views > 1 ? "s" : ""}
                      </span>
                    </div>
                    <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className="block h-full rounded-full bg-[var(--color-emerald)]"
                        style={{ width: `${(project.views / maxProjectViews) * 100}%` }}
                      />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-3" labelledBy="pipeline-title">
          <div className="flex items-center justify-between gap-4">
            <h2 id="pipeline-title" className="font-[family-name:var(--font-display)] text-lg font-bold">
              Pipeline des leads
            </h2>
            <Link href="/admin/leads" className="text-sm font-semibold text-[var(--color-odoo)] hover:underline">
              Tous les leads
            </Link>
          </div>
          <div
            className="mt-5 flex h-3 overflow-hidden rounded-full bg-slate-100"
            role="img"
            aria-label={`Répartition : ${Object.entries(stats.pipeline)
              .map(([status, count]) => `${leadStatusLabels[status as keyof typeof leadStatusLabels]} ${count}`)
              .join(", ")}`}
          >
            {pipelineTotal > 0
              ? Object.entries(stats.pipeline).map(([status, count]) =>
                  count > 0 ? (
                    <MotionReveal
                      key={status}
                      variant="grow"
                      className={`origin-left ${pipelineColors[status as keyof typeof pipelineColors]}`}
                      style={{ width: `${(count / pipelineTotal) * 100}%` }}
                    >
                      <span className="sr-only">{count}</span>
                    </MotionReveal>
                  ) : null,
                )
              : null}
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Object.entries(stats.pipeline).map(([status, count]) => (
              <li key={status}>
                <Link
                  href={`/admin/leads?status=${status}`}
                  className="block rounded-2xl border border-[var(--color-border)] px-3 py-2.5 transition hover:border-[var(--color-odoo)]"
                >
                  <span className="flex items-center gap-2 text-xs font-semibold text-[var(--color-text-muted)]">
                    <span aria-hidden="true" className={`h-2 w-2 rounded-full ${pipelineColors[status as keyof typeof pipelineColors]}`} />
                    {leadStatusLabels[status as keyof typeof leadStatusLabels]}
                  </span>
                  <span className="mt-1 block font-[family-name:var(--font-display)] text-2xl font-bold">{count}</span>
                </Link>
              </li>
            ))}
          </ul>

          <h3 className="mt-7 text-sm font-bold text-[var(--color-text)]">Dernières demandes</h3>
          {stats.recentLeads.length === 0 ? (
            <EmptyState title="Aucune demande pour l'instant">Les leads du formulaire de diagnostic apparaîtront ici.</EmptyState>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--color-border)]">
              {stats.recentLeads.map((lead) => (
                <li key={lead.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{lead.name}</p>
                    <p className="truncate text-xs text-[var(--color-text-muted)]">
                      {lead.company} · {leadTypeLabels[lead.type]} · {dateTimeFormat.format(lead.createdAt)}
                    </p>
                  </div>
                  <Badge tone={leadStatusTones[lead.status as keyof typeof leadStatusTones]}>
                    {leadStatusLabels[lead.status as keyof typeof leadStatusLabels]}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6 lg:col-span-2" labelledBy="activity-title">
          <h2 id="activity-title" className="font-[family-name:var(--font-display)] text-lg font-bold">
            Activité récente
          </h2>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">Extrait du journal d&apos;audit.</p>
          {stats.activity.length === 0 ? (
            <p className="mt-6 text-sm text-[var(--color-text-muted)]">Aucune action enregistrée.</p>
          ) : (
            <ol className="relative mt-5 space-y-4 border-l-2 border-dashed border-slate-200 pl-5">
              {stats.activity.map((entry) => (
                <li key={entry.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-[var(--color-odoo)] ring-1 ring-[#e6d3e1]"
                  />
                  <p className="text-sm font-semibold text-[var(--color-text)]">
                    {auditActionLabels[entry.action] ?? entry.action}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {entry.actor ?? "Système"} · {dateTimeFormat.format(entry.createdAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
}
