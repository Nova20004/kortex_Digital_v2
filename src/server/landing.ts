import { unstable_cache } from "next/cache";
import {
  defaultContent,
  defaultProjects,
  defaultRoi,
  parseMetrics,
  type LandingContent,
  type LandingData,
  type LandingProject,
  type RoiSettings,
} from "@/lib/content";
import { siteLocale } from "@/lib/site";
import { getPrisma } from "@/server/db";
import { roiConfigSchema } from "@/server/schemas";

function mergeContent(
  rows: { key: string; value: unknown }[],
): LandingContent {
  const byKey = new Map(rows.map((row) => [row.key, row.value]));
  return {
    hero: { ...defaultContent.hero, ...(asRecord(byKey.get("hero")) as LandingContent["hero"]) },
    tiles: Array.isArray(byKey.get("tiles"))
      ? (byKey.get("tiles") as LandingContent["tiles"])
      : defaultContent.tiles,
    beforeAfter: {
      ...defaultContent.beforeAfter,
      ...(asRecord(byKey.get("beforeAfter")) as LandingContent["beforeAfter"]),
    },
    pipeline: {
      ...defaultContent.pipeline,
      ...(asRecord(byKey.get("pipeline")) as LandingContent["pipeline"]),
    },
    services: {
      ...defaultContent.services,
      ...(asRecord(byKey.get("services")) as LandingContent["services"]),
    },
    methodology: {
      ...defaultContent.methodology,
      ...(asRecord(byKey.get("methodology")) as LandingContent["methodology"]),
    },
    quote: { ...defaultContent.quote, ...(asRecord(byKey.get("quote")) as LandingContent["quote"]) },
    principles: {
      ...defaultContent.principles,
      ...(asRecord(byKey.get("principles")) as LandingContent["principles"]),
    },
    footer: {
      ...defaultContent.footer,
      ...(asRecord(byKey.get("footer")) as LandingContent["footer"]),
    },
    seo: { ...defaultContent.seo, ...(asRecord(byKey.get("seo")) as LandingContent["seo"]) },
  };
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

/** Config ROI en base si cohérente (bornes et défauts), sinon valeurs par défaut. */
function toRoiSettings(
  row: {
    coefficient: { toString(): string } | number;
    weeksPerYear: number;
    minCollaborators: number;
    maxCollaborators: number;
    minHoursPerWeek: number;
    maxHoursPerWeek: number;
    defaultCollaborators: number;
    defaultHoursPerWeek: number;
  } | null,
): RoiSettings {
  if (!row) return defaultRoi;
  const parsed = roiConfigSchema.safeParse({
    coefficient: Number(row.coefficient),
    weeksPerYear: row.weeksPerYear,
    minCollaborators: row.minCollaborators,
    maxCollaborators: row.maxCollaborators,
    minHoursPerWeek: row.minHoursPerWeek,
    maxHoursPerWeek: row.maxHoursPerWeek,
    defaultCollaborators: row.defaultCollaborators,
    defaultHoursPerWeek: row.defaultHoursPerWeek,
  });
  if (!parsed.success) {
    console.error("[landing] invalid RoiConfig in database, using defaults");
    return defaultRoi;
  }
  return parsed.data;
}

const PLACEHOLDER_COVERS: Record<LandingProject["category"], string> = {
  ODOO: "/images/projects/odoo-negoce.svg",
  N8N: "/images/projects/n8n-whatsapp.svg",
  AI: "/images/projects/n8n-agent.svg",
};

async function readLandingData(): Promise<LandingData> {
  try {
    const prisma = getPrisma();
    const [contents, roi, projects] = await Promise.all([
      prisma.siteContent.findMany({ where: { locale: siteLocale } }),
      prisma.roiConfig.findUnique({ where: { id: "default" } }),
      prisma.project.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      }),
    ]);

    const mappedProjects: LandingProject[] = projects.map((project) => ({
      id: project.id,
      title: project.title,
      slug: project.slug,
      excerpt: project.excerpt,
      category: project.category,
      metrics: parseMetrics(project.metrics),
      coverImage: project.coverImage || PLACEHOLDER_COVERS[project.category],
      sortOrder: project.sortOrder,
      publishedAt: (project.publishedAt ?? project.createdAt).toISOString(),
    }));

    // Base joignable : seuls les projets réellement publiés sont affichés, même si la liste est vide.
    return {
      content: contents.length > 0 ? mergeContent(contents) : defaultContent,
      roi: toRoiSettings(roi),
      projects: mappedProjects,
    };
  } catch {
    console.error("[landing] database unavailable, serving default content");
    return {
      content: defaultContent,
      roi: defaultRoi,
      projects: defaultProjects,
    };
  }
}

export const getLandingData = unstable_cache(readLandingData, ["landing-data"], {
  tags: ["landing", "projects", "roi-config", "site-content"],
  revalidate: 3600,
});
