import { unstable_cache } from "next/cache";
import { localeMeta, type Locale } from "@/i18n/config";
import {
  defaultRoi,
  getDefaultContent,
  getDefaultProjects,
  parseMetrics,
  type LandingContent,
  type LandingData,
  type LandingProject,
  type RoiSettings,
} from "@/lib/content";
import { defaultProjectsEn, defaultProjectSlugsEn } from "@/lib/content-en";
import { localizeTestimonial, quoteAsTestimonial, withQuoteTranslation } from "@/lib/testimonials";
import { getPrisma } from "@/server/db";
import { roiConfigSchema } from "@/server/schemas";

function mergeContent(
  rows: { key: string; value: unknown }[],
  defaultContent: LandingContent,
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
export function toRoiSettings(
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

/** Version anglaise d'un projet : traduction saisie en admin, sinon traduction de démonstration, sinon français. */
function localizeProject(
  project: LandingProject,
  translations: unknown,
  locale: Locale,
): LandingProject {
  if (locale !== "en") return project;
  const en = asRecord(asRecord(translations).en);
  const demo = defaultProjectsEn[defaultProjectSlugsEn[project.slug] ?? ""];
  const metrics = parseMetrics(en.metrics);
  return {
    ...project,
    title: typeof en.title === "string" && en.title ? en.title : (demo?.title ?? project.title),
    excerpt: typeof en.excerpt === "string" && en.excerpt ? en.excerpt : (demo?.excerpt ?? project.excerpt),
    metrics: metrics.length > 0 ? metrics : (demo?.metrics ?? project.metrics),
  };
}

async function readLandingData(locale: Locale): Promise<LandingData> {
  const defaultContent = getDefaultContent(locale);
  try {
    const prisma = getPrisma();
    const [contents, roi, projects, testimonials] = await Promise.all([
      prisma.siteContent.findMany({ where: { locale: localeMeta[locale].contentLocale } }),
      prisma.roiConfig.findUnique({ where: { id: "default" } }),
      prisma.project.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      }),
      prisma.testimonial.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      }),
    ]);

    const mappedProjects: LandingProject[] = projects.map((project) =>
      localizeProject(
        {
          id: project.id,
          title: project.title,
          slug: project.slug,
          excerpt: project.excerpt,
          category: project.category,
          metrics: parseMetrics(project.metrics),
          coverImage: project.coverImage || PLACEHOLDER_COVERS[project.category],
          sortOrder: project.sortOrder,
          publishedAt: (project.publishedAt ?? project.createdAt).toISOString(),
        },
        project.translations,
        locale,
      ),
    );

    const content = contents.length > 0 ? mergeContent(contents, defaultContent) : defaultContent;
    // Base joignable : seuls les projets réellement publiés sont affichés, même si la liste est vide.
    return {
      content,
      roi: toRoiSettings(roi),
      projects: mappedProjects,
      testimonials:
        testimonials.length > 0
          ? testimonials.map((testimonial) => localizeTestimonial(withQuoteTranslation(testimonial, content.quote), locale))
          : [quoteAsTestimonial(content.quote)],
    };
  } catch {
    console.error("[landing] database unavailable, serving default content");
    return {
      content: defaultContent,
      roi: defaultRoi,
      projects: getDefaultProjects(locale),
      testimonials: [quoteAsTestimonial(defaultContent.quote)],
    };
  }
}

/** Données de la landing par langue (la locale fait partie de la clé de cache). */
export const getLandingData = unstable_cache(readLandingData, ["landing-data"], {
  tags: ["landing", "projects", "roi-config", "site-content", "testimonials"],
  revalidate: 3600,
});
