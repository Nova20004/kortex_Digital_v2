import type { Metadata } from "next";
import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { LeadItem } from "@/components/admin/LeadItem";
import { leadStatusLabels, leadTypeLabels } from "@/components/admin/labels";
import { Card, EmptyState, PageHeader, ReadOnlyNotice, buttonStyles } from "@/components/admin/ui";
import { MotionReveal } from "@/components/ui/MotionReveal";
import { parsePublicPath } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { listLeads } from "@/server/admin-data";
import { canEdit, requireAdminPage } from "@/server/admin-guard";
import { leadFilterSchema, type LeadFilterInput } from "@/server/schemas";

export const metadata: Metadata = { title: "Leads" };

type SearchParams = Record<string, string | string[] | undefined>;

function readFilter(params: SearchParams): LeadFilterInput {
  const pick = (key: string) => (typeof params[key] === "string" && params[key] ? params[key] : undefined);
  const parsed = leadFilterSchema.safeParse({
    status: pick("status"),
    type: pick("type"),
    q: pick("q"),
    page: pick("page"),
    pageSize: 20,
  });
  return parsed.success ? parsed.data : { page: 1, pageSize: 20 };
}

function buildQuery(filter: Partial<LeadFilterInput>): string {
  const query = new URLSearchParams();
  if (filter.status) query.set("status", filter.status);
  if (filter.type) query.set("type", filter.type);
  if (filter.q) query.set("q", filter.q);
  if (filter.page && filter.page > 1) query.set("page", String(filter.page));
  const value = query.toString();
  return value ? `?${value}` : "";
}

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const session = await requireAdminPage();
  const editable = canEdit(session);
  const filter = readFilter(await searchParams);
  const { items, total, byStatus, pageCount } = await listLeads(filter);
  const allCount = Object.values(byStatus).reduce((sum, value) => sum + value, 0);

  const tabs = [
    { id: undefined, label: "Tous", count: allCount },
    ...(["NEW", "CONTACTED", "QUALIFIED", "ARCHIVED"] as const).map((status) => ({
      id: status,
      label: leadStatusLabels[status],
      count: byStatus[status],
    })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        annotation="demandes entrantes"
        title={
          <>
            Suivi des <span className="hl hl-blue">leads</span>
          </>
        }
        description="Qualifiez les demandes de diagnostic et d'audit, et gardez vos notes internes au même endroit."
        actions={
          editable ? (
            <a
              href={`/api/admin/leads/export${buildQuery({ ...filter, page: 1 })}`}
              className={buttonStyles.secondary}
              download
            >
              <AdminIcon name="download" className="h-4 w-4" />
              Exporter en CSV
            </a>
          ) : null
        }
      />

      {!editable ? <ReadOnlyNotice /> : null}

      <MotionReveal variant="fade">
        <nav aria-label="Filtrer par statut" className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = filter.status === tab.id;
            return (
              <Link
                key={tab.label}
                href={`/admin/leads${buildQuery({ status: tab.id, type: filter.type, q: filter.q })}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition",
                  active
                    ? "border-transparent bg-[var(--color-odoo)] text-white"
                    : "border-[var(--color-border)] bg-white text-[var(--color-text)] hover:border-[var(--color-odoo)]",
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-xs tabular-nums",
                    active ? "bg-white/20" : "bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)]",
                  )}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </nav>
      </MotionReveal>

      <Card className="p-4 sm:p-5" as="div">
        <form method="get" className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end" role="search">
          {filter.status ? <input type="hidden" name="status" value={filter.status} /> : null}
          <div>
            <label htmlFor="q" className="mb-1 block text-sm font-semibold">
              Rechercher
            </label>
            <input
              id="q"
              name="q"
              type="search"
              maxLength={120}
              defaultValue={filter.q}
              placeholder="Nom, email ou entreprise"
              className="min-h-11 w-full rounded-2xl border border-[var(--color-border)] px-3 text-sm outline-none focus:border-[var(--color-odoo)]"
            />
          </div>
          <div>
            <label htmlFor="type" className="mb-1 block text-sm font-semibold">
              Type
            </label>
            <select
              id="type"
              name="type"
              defaultValue={filter.type ?? ""}
              className="min-h-11 w-full rounded-2xl border border-[var(--color-border)] bg-white px-3 text-sm outline-none focus:border-[var(--color-odoo)]"
            >
              <option value="">Tous les types</option>
              <option value="DIAGNOSTIC">{leadTypeLabels.DIAGNOSTIC}</option>
              <option value="AUDIT">{leadTypeLabels.AUDIT}</option>
            </select>
          </div>
          <button type="submit" className={buttonStyles.primary}>
            Filtrer
          </button>
        </form>
      </Card>

      <p className="text-sm text-[var(--color-text-muted)]" role="status">
        {total} lead{total > 1 ? "s" : ""} correspondant{total > 1 ? "s" : ""}
      </p>

      {items.length === 0 ? (
        <EmptyState title="Aucun lead ici">Modifiez les filtres ou revenez après les prochaines demandes.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {items.map((lead) => (
            <LeadItem
              key={lead.id}
              editable={editable}
              lead={{
                id: lead.id,
                name: lead.name,
                email: lead.email,
                company: lead.company,
                phone: lead.phone,
                message: lead.message,
                type: lead.type,
                status: lead.status,
                internalNotes: lead.internalNotes ?? "",
                createdAt: lead.createdAt.toISOString(),
                consentAt: lead.consentAt.toISOString(),
                sourcePage: lead.sourcePath ? parsePublicPath(lead.sourcePath).internal : null,
                hasRoi: lead.roiSnapshot !== null,
              }}
            />
          ))}
        </ul>
      )}

      {pageCount > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-3">
          {filter.page > 1 ? (
            <Link href={`/admin/leads${buildQuery({ ...filter, page: filter.page - 1 })}`} className={buttonStyles.secondary}>
              Page précédente
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-[var(--color-text-muted)]">
            Page {filter.page} sur {pageCount}
          </span>
          {filter.page < pageCount ? (
            <Link href={`/admin/leads${buildQuery({ ...filter, page: filter.page + 1 })}`} className={buttonStyles.secondary}>
              Page suivante
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
