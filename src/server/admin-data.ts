import type { Prisma } from "@/generated/prisma/client";
import { localeMeta, parsePublicPath, publicPages, type Locale, type PublicPage } from "@/i18n/config";
import { defaultRoi, getDefaultContent, parseMetrics, type LandingContent, type RoiSettings } from "@/lib/content";
import { parseProposalSnapshot, type ProposalSnapshot } from "@/lib/pricing";
import { parseRoiSnapshot, type RoiSnapshot } from "@/lib/roi";
import { redact } from "@/server/audit";
import { getPrisma } from "@/server/db";
import { type LeadFilterInput, type SiteContentKey, siteContentKeys } from "@/server/schemas";

const KPI_PERIOD_DAYS = 30;

export type DashboardStats = {
  periodDays: number;
  leads: { total: number; diagnostic: number; audit: number; qualified: number; conversionRate: number };
  pipeline: Record<"NEW" | "CONTACTED" | "QUALIFIED" | "ARCHIVED", number>;
  projects: { published: number; draft: number };
  analytics: {
    pageViews: number;
    simulator: number;
    projectViews: number;
    /** Vues par page publique et par langue (une vue par session et par URL). */
    byPage: { page: PublicPage; fr: number; en: number }[];
    topProjects: { id: string; title: string; views: number }[];
  };
  recentLeads: { id: string; name: string; company: string; type: "DIAGNOSTIC" | "AUDIT"; status: string; createdAt: Date }[];
  activity: { id: string; action: string; entityType: string; actor: string | null; createdAt: Date }[];
};

export async function getDashboardStats(): Promise<DashboardStats> {
  const prisma = getPrisma();
  const since = new Date(Date.now() - KPI_PERIOD_DAYS * 24 * 60 * 60 * 1000);
  const inPeriod = { createdAt: { gte: since } };

  const [byType, qualified, byStatus, published, draft, pageViews, simulator, recentLeads, activity, byPath, byProject, projectViews] =
    await Promise.all([
      prisma.lead.groupBy({ by: ["type"], where: inPeriod, _count: { _all: true } }),
      prisma.lead.count({ where: { ...inPeriod, status: "QUALIFIED" } }),
      prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.project.count({ where: { status: "PUBLISHED" } }),
      prisma.project.count({ where: { status: "DRAFT" } }),
      prisma.analyticsEvent.count({ where: { ...inPeriod, type: "PAGE_VIEW" } }),
      prisma.analyticsEvent.count({ where: { ...inPeriod, type: { in: ["SIMULATOR_VIEW", "SIMULATOR_INTERACT"] } } }),
      prisma.lead.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, name: true, company: true, type: true, status: true, createdAt: true },
      }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
        select: { id: true, action: true, entityType: true, createdAt: true, actor: { select: { name: true } } },
      }),
      prisma.analyticsEvent.groupBy({ by: ["path"], where: { ...inPeriod, type: "PAGE_VIEW" }, _count: { _all: true } }),
      prisma.analyticsEvent.groupBy({
        by: ["entityId"],
        where: { ...inPeriod, type: "PROJECT_VIEW", entityId: { not: null } },
        _count: { _all: true },
        orderBy: { _count: { entityId: "desc" } },
        take: 5,
      }),
      prisma.analyticsEvent.count({ where: { ...inPeriod, type: "PROJECT_VIEW" } }),
    ]);

  const byPage = publicPages.map((page) => ({ page, fr: 0, en: 0 }));
  for (const row of byPath) {
    const { locale, internal } = parsePublicPath(row.path);
    const entry = byPage.find((item) => item.page === internal);
    if (entry) entry[locale] += row._count._all;
  }
  const projectIds = byProject.map((row) => row.entityId).filter((id): id is string => Boolean(id));
  const projectTitles = projectIds.length
    ? await prisma.project.findMany({ where: { id: { in: projectIds } }, select: { id: true, title: true } })
    : [];
  const topProjects = byProject.flatMap((row) => {
    const project = projectTitles.find((item) => item.id === row.entityId);
    return project ? [{ id: project.id, title: project.title, views: row._count._all }] : [];
  });

  const diagnostic = byType.find((row) => row.type === "DIAGNOSTIC")?._count._all ?? 0;
  const audit = byType.find((row) => row.type === "AUDIT")?._count._all ?? 0;
  const total = diagnostic + audit;
  const pipeline = { NEW: 0, CONTACTED: 0, QUALIFIED: 0, ARCHIVED: 0 };
  for (const row of byStatus) pipeline[row.status] = row._count._all;

  return {
    periodDays: KPI_PERIOD_DAYS,
    leads: { total, diagnostic, audit, qualified, conversionRate: total === 0 ? 0 : qualified / total },
    pipeline,
    projects: { published, draft },
    analytics: { pageViews, simulator, projectViews, byPage, topProjects },
    recentLeads,
    activity: activity.map((entry) => ({
      id: entry.id,
      action: entry.action,
      entityType: entry.entityType,
      actor: entry.actor?.name ?? null,
      createdAt: entry.createdAt,
    })),
  };
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

export function leadWhere(filter: Pick<LeadFilterInput, "status" | "type" | "q">): Prisma.LeadWhereInput {
  const where: Prisma.LeadWhereInput = {};
  if (filter.status) where.status = filter.status;
  if (filter.type) where.type = filter.type;
  if (filter.q) {
    where.OR = [
      { name: { contains: filter.q, mode: "insensitive" } },
      { email: { contains: filter.q, mode: "insensitive" } },
      { company: { contains: filter.q, mode: "insensitive" } },
    ];
  }
  return where;
}

export async function listLeads(filter: LeadFilterInput) {
  const prisma = getPrisma();
  const where = leadWhere(filter);
  const [items, total, counts] = await Promise.all([
    prisma.lead.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filter.page - 1) * filter.pageSize,
      take: filter.pageSize,
    }),
    prisma.lead.count({ where }),
    prisma.lead.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const byStatus = { NEW: 0, CONTACTED: 0, QUALIFIED: 0, ARCHIVED: 0 };
  for (const row of counts) byStatus[row.status] = row._count._all;
  return { items, total, byStatus, pageCount: Math.max(1, Math.ceil(total / filter.pageSize)) };
}

export type LeadDetail = {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string | null;
  message: string | null;
  type: "DIAGNOSTIC" | "AUDIT";
  status: "NEW" | "CONTACTED" | "QUALIFIED" | "ARCHIVED";
  internalNotes: string;
  consentAt: Date;
  createdAt: Date;
  updatedAt: Date;
  sourcePath: string | null;
  sourceCta: string | null;
  locale: string | null;
  roiSnapshot: RoiSnapshot | null;
  proposalSnapshot: ProposalSnapshot | null;
  history: { id: string; action: string; actor: string | null; createdAt: Date; details: Record<string, string> }[];
};

export async function getLeadDetail(id: string): Promise<LeadDetail | null> {
  const prisma = getPrisma();
  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) return null;
  const history = await prisma.auditLog.findMany({
    where: { entityType: "lead", entityId: id },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, action: true, metadata: true, createdAt: true, actor: { select: { name: true } } },
  });
  return {
    id: lead.id,
    name: lead.name,
    email: lead.email,
    company: lead.company,
    phone: lead.phone,
    message: lead.message,
    type: lead.type,
    status: lead.status,
    internalNotes: lead.internalNotes ?? "",
    consentAt: lead.consentAt,
    createdAt: lead.createdAt,
    updatedAt: lead.updatedAt,
    sourcePath: lead.sourcePath,
    sourceCta: lead.sourceCta,
    locale: lead.locale,
    roiSnapshot: parseRoiSnapshot(lead.roiSnapshot),
    proposalSnapshot: parseProposalSnapshot(lead.proposalSnapshot),
    history: history.map((entry) => ({
      id: entry.id,
      action: entry.action,
      actor: entry.actor?.name ?? null,
      createdAt: entry.createdAt,
      details: maskAuditMetadata(entry.metadata),
    })),
  };
}

// ---------------------------------------------------------------------------
// Retours clients
// ---------------------------------------------------------------------------

export async function listTestimonials() {
  return getPrisma().testimonial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      author: true,
      role: true,
      company: true,
      quote: true,
      satisfaction: true,
      category: true,
      status: true,
      translations: true,
      updatedAt: true,
    },
  });
}

export type TestimonialFormValues = {
  id?: string;
  author: string;
  role: string;
  company: string;
  quote: string;
  satisfaction: number;
  category: "ODOO" | "N8N" | "AI";
  status: "DRAFT" | "PUBLISHED";
  sortOrder: number;
  /** Version anglaise optionnelle : champs vides = repli sur le français. */
  en: { quote: string; role: string; company: string };
};

function readRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

export function hasEnglishTranslation(translations: unknown): boolean {
  const en = readRecord(readRecord(translations).en);
  return ["quote", "role", "company"].some((key) => typeof en[key] === "string" && en[key] !== "");
}

export async function getTestimonialForm(id: string): Promise<TestimonialFormValues | null> {
  const testimonial = await getPrisma().testimonial.findUnique({ where: { id } });
  if (!testimonial) return null;
  const en = readRecord(readRecord(testimonial.translations).en);
  const text = (value: unknown) => (typeof value === "string" ? value : "");
  return {
    id: testimonial.id,
    author: testimonial.author,
    role: testimonial.role ?? "",
    company: testimonial.company,
    quote: testimonial.quote,
    satisfaction: testimonial.satisfaction,
    category: testimonial.category,
    status: testimonial.status,
    sortOrder: testimonial.sortOrder,
    en: { quote: text(en.quote), role: text(en.role), company: text(en.company) },
  };
}

export async function nextTestimonialSortOrder(): Promise<number> {
  const last = await getPrisma().testimonial.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  return (last?.sortOrder ?? 0) + 1;
}

// ---------------------------------------------------------------------------
// Projets
// ---------------------------------------------------------------------------

export async function listProjects() {
  return getPrisma().project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      category: true,
      status: true,
      sortOrder: true,
      coverImage: true,
      publishedAt: true,
      updatedAt: true,
    },
  });
}

export type ProjectFormValues = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: "ODOO" | "N8N" | "AI";
  status: "DRAFT" | "PUBLISHED";
  sortOrder: number;
  coverImage: string;
  metrics: { label: string; value: string }[];
  /** Version anglaise optionnelle : champs vides = repli sur le français. */
  en?: { title: string; excerpt: string; metrics: { label: string; value: string }[] };
};

function readEnglish(translations: unknown): ProjectFormValues["en"] {
  if (!translations || typeof translations !== "object" || Array.isArray(translations)) return undefined;
  const en = (translations as Record<string, unknown>).en;
  if (!en || typeof en !== "object" || Array.isArray(en)) return undefined;
  const record = en as Record<string, unknown>;
  return {
    title: typeof record.title === "string" ? record.title : "",
    excerpt: typeof record.excerpt === "string" ? record.excerpt : "",
    metrics: parseMetrics(record.metrics),
  };
}

export async function getProjectForm(id: string): Promise<ProjectFormValues | null> {
  const project = await getPrisma().project.findUnique({ where: { id } });
  if (!project) return null;
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    excerpt: project.excerpt,
    content: project.content,
    category: project.category,
    status: project.status,
    sortOrder: project.sortOrder,
    coverImage: project.coverImage ?? "",
    metrics: parseMetrics(project.metrics),
    en: readEnglish(project.translations),
  };
}

export async function nextProjectSortOrder(): Promise<number> {
  const last = await getPrisma().project.findFirst({ orderBy: { sortOrder: "desc" }, select: { sortOrder: true } });
  return (last?.sortOrder ?? 0) + 1;
}

// ---------------------------------------------------------------------------
// Contenu & simulateur
// ---------------------------------------------------------------------------

export type ContentSection = { key: SiteContentKey; value: unknown; updatedAt: Date | null };

/** Valeur en base fusionnée sur la valeur par défaut, pour que le formulaire expose tous les champs. */
function withDefaults(key: SiteContentKey, stored: unknown, locale: Locale): unknown {
  const fallback = getDefaultContent(locale)[key as keyof LandingContent];
  if (Array.isArray(fallback)) {
    return Array.isArray(stored) && stored.length === fallback.length ? stored : fallback;
  }
  const base: Record<string, unknown> = { ...fallback };
  if (key === "principles" && !("subtitle" in base)) base.subtitle = "";
  if (stored && typeof stored === "object" && !Array.isArray(stored)) {
    for (const [field, value] of Object.entries(stored)) {
      if (field in base && (typeof value === typeof base[field] || base[field] === undefined)) base[field] = value;
    }
  }
  return base;
}

export async function getContentSections(locale: Locale): Promise<ContentSection[]> {
  const rows = await getPrisma().siteContent.findMany({ where: { locale: localeMeta[locale].contentLocale } });
  const byKey = new Map(rows.map((row) => [row.key, row]));
  return siteContentKeys.map((key) => {
    const row = byKey.get(key);
    return { key, value: withDefaults(key, row?.value, locale), updatedAt: row?.updatedAt ?? null };
  });
}

// ---------------------------------------------------------------------------
// Paramètres : webhook, utilisateurs, journal d'audit
// ---------------------------------------------------------------------------

export type WebhookSettingsView = {
  url: string;
  enabled: boolean;
  hasSecret: boolean;
  updatedAt: Date | null;
  envFallback: boolean;
};

/** Le secret n'est jamais renvoyé : seule sa présence est exposée. */
export async function getWebhookSettings(): Promise<WebhookSettingsView> {
  const config = await getPrisma().webhookConfig.findUnique({ where: { id: "default" } });
  return {
    url: config?.url ?? "",
    enabled: config?.enabled ?? false,
    hasSecret: Boolean(config?.secret),
    updatedAt: config?.updatedAt ?? null,
    envFallback: Boolean(process.env.N8N_WEBHOOK_URL?.trim() && process.env.N8N_WEBHOOK_SECRET?.trim()),
  };
}

export async function listUsers() {
  return getPrisma().user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, email: true, role: true, lastLoginAt: true, createdAt: true },
  });
}

const EMAIL_PATTERN = /([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

/** Masquage d'affichage, en plus de celui appliqué à l'écriture : clés sensibles et adresses email. */
export function maskAuditMetadata(metadata: unknown): Record<string, string> {
  const redacted = redact(metadata);
  if (!redacted || typeof redacted !== "object" || Array.isArray(redacted)) return {};
  const output: Record<string, string> = {};
  for (const [key, value] of Object.entries(redacted)) {
    if (value === null || value === undefined || value === "") continue;
    const text = typeof value === "string" ? value : JSON.stringify(value);
    output[key] = text.replace(EMAIL_PATTERN, "$1***@$2").slice(0, 160);
  }
  return output;
}

export const AUDIT_PAGE_SIZE = 25;

export async function listAuditLog(filter: { entityType?: string; page: number }) {
  const prisma = getPrisma();
  const where: Prisma.AuditLogWhereInput = filter.entityType ? { entityType: filter.entityType } : {};
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (filter.page - 1) * AUDIT_PAGE_SIZE,
      take: AUDIT_PAGE_SIZE,
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        metadata: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);
  return {
    total,
    pageCount: Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE)),
    items: rows.map((row) => ({
      id: row.id,
      action: row.action,
      entityType: row.entityType,
      entityId: row.entityId,
      actor: row.actor?.name ?? null,
      createdAt: row.createdAt,
      details: maskAuditMetadata(row.metadata),
    })),
  };
}

export async function getRoiForm(): Promise<{ values: RoiSettings; updatedAt: Date | null }> {
  const row = await getPrisma().roiConfig.findUnique({ where: { id: "default" } });
  if (!row) return { values: defaultRoi, updatedAt: null };
  return {
    values: {
      coefficient: Number(row.coefficient),
      weeksPerYear: row.weeksPerYear,
      minCollaborators: row.minCollaborators,
      maxCollaborators: row.maxCollaborators,
      minHoursPerWeek: row.minHoursPerWeek,
      maxHoursPerWeek: row.maxHoursPerWeek,
      defaultCollaborators: row.defaultCollaborators,
      defaultHoursPerWeek: row.defaultHoursPerWeek,
    },
    updatedAt: row.updatedAt,
  };
}
