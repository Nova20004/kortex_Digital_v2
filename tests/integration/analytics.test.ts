import { describe, expect, it } from "vitest";
import { POST as track } from "@/app/api/analytics/route";
import { getDashboardStats } from "@/server/admin-data";
import { getPrisma } from "@/server/db";
import { jsonRequest } from "./fixtures";

const consent = (analytics: 0 | 1) => `kortex_consent=${encodeURIComponent(JSON.stringify({ a: analytics, p: 0 }))}`;
const event = { type: "PAGE_VIEW", path: "/", sessionId: "0b7c9a52-3f1e-4c55-9a1d-1c2b3d4e5f60" };

describe("POST /api/analytics (consentement)", () => {
  it("n'enregistre rien sans consentement, sans erreur pour la page (204)", async () => {
    const response = await track(jsonRequest("/api/analytics", event, { "x-forwarded-for": "198.51.100.1" }));
    expect(response.status).toBe(204);
    expect(await getPrisma().analyticsEvent.count()).toBe(0);
  });

  it("n'enregistre rien si la mesure d'audience a été refusée", async () => {
    const response = await track(jsonRequest("/api/analytics", event, { cookie: consent(0), "x-forwarded-for": "198.51.100.2" }));
    expect(response.status).toBe(204);
    expect(await getPrisma().analyticsEvent.count()).toBe(0);
  });

  it("enregistre l'événement avec consentement, sans IP", async () => {
    const response = await track(
      jsonRequest("/api/analytics", { ...event, type: "SIMULATOR_INTERACT" }, { cookie: consent(1), "x-forwarded-for": "198.51.100.3" }),
    );
    expect(response.status).toBe(204);
    const rows = await getPrisma().analyticsEvent.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ type: "SIMULATOR_INTERACT", path: "/", sessionId: event.sessionId });
    expect(JSON.stringify(rows[0])).not.toContain("198.51.100.3");
  });

  it("refuse un chemin non suivi (admin) ou un type inconnu", async () => {
    const admin = await track(jsonRequest("/api/analytics", { ...event, path: "/admin" }, { cookie: consent(1), "x-forwarded-for": "198.51.100.4" }));
    expect(admin.status).toBe(400);
    const unknown = await track(jsonRequest("/api/analytics", { ...event, type: "CLICK" }, { cookie: consent(1), "x-forwarded-for": "198.51.100.4" }));
    expect(unknown.status).toBe(400);
    expect(await getPrisma().analyticsEvent.count()).toBe(0);
  });

  it("refuse une origine étrangère", async () => {
    const response = await track(
      jsonRequest("/api/analytics", event, { cookie: consent(1), origin: "https://autre-site.invalid", "x-forwarded-for": "198.51.100.5" }),
    );
    expect(response.status).toBe(403);
  });

});

async function createProject(status: "DRAFT" | "PUBLISHED", slug: string) {
  return getPrisma().project.create({
    data: { title: slug, slug, excerpt: "Résumé", content: "", category: "ODOO", metrics: [], status },
  });
}

describe("POST /api/analytics (pages dédiées, langues, projets)", () => {
  it("enregistre les vues des pages EN avec la langue déduite de l'URL", async () => {
    const response = await track(
      jsonRequest("/api/analytics", { ...event, path: "/en/pricing" }, { cookie: consent(1), "x-forwarded-for": "198.51.100.6" }),
    );
    expect(response.status).toBe(204);
    const [row] = await getPrisma().analyticsEvent.findMany();
    expect(row).toMatchObject({ type: "PAGE_VIEW", path: "/en/pricing", locale: "en", entityId: null });
  });

  it("refuse une URL non canonique (/en/cas-clients) et un projectId hors PROJECT_VIEW", async () => {
    const alias = await track(
      jsonRequest("/api/analytics", { ...event, path: "/en/cas-clients" }, { cookie: consent(1), "x-forwarded-for": "198.51.100.7" }),
    );
    expect(alias.status).toBe(400);
    const project = await createProject("PUBLISHED", "projet-vu");
    const mixed = await track(
      jsonRequest("/api/analytics", { ...event, projectId: project.id }, { cookie: consent(1), "x-forwarded-for": "198.51.100.7" }),
    );
    expect(mixed.status).toBe(400);
    expect(await getPrisma().analyticsEvent.count()).toBe(0);
  });

  it("compte la vue d'un projet publié, refuse un brouillon", async () => {
    const published = await createProject("PUBLISHED", "projet-publie");
    const draft = await createProject("DRAFT", "projet-brouillon");
    const headers = { cookie: consent(1), "x-forwarded-for": "198.51.100.8" };

    const ok = await track(
      jsonRequest("/api/analytics", { ...event, type: "PROJECT_VIEW", path: "/cas-clients", projectId: published.id }, headers),
    );
    expect(ok.status).toBe(204);
    const refused = await track(
      jsonRequest("/api/analytics", { ...event, type: "PROJECT_VIEW", path: "/cas-clients", projectId: draft.id }, headers),
    );
    expect(refused.status).toBe(400);

    const rows = await getPrisma().analyticsEvent.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ type: "PROJECT_VIEW", entityId: published.id, locale: "fr", path: "/cas-clients" });
  });
});

describe("KPIs d'audience du tableau de bord", () => {
  it("ventile les vues par page et par langue et classe les projets les plus vus", async () => {
    const prisma = getPrisma();
    const top = await createProject("PUBLISHED", "projet-top");
    const other = await createProject("PUBLISHED", "projet-autre");
    const base = { sessionId: event.sessionId };
    await prisma.analyticsEvent.createMany({
      data: [
        { ...base, type: "PAGE_VIEW", path: "/", locale: "fr" },
        { ...base, type: "PAGE_VIEW", path: "/en", locale: "en" },
        { ...base, type: "PAGE_VIEW", path: "/en/pricing", locale: "en" },
        { ...base, type: "PAGE_VIEW", path: "/tarification", locale: "fr" },
        { ...base, type: "PROJECT_VIEW", path: "/cas-clients", locale: "fr", entityId: top.id },
        { ...base, type: "PROJECT_VIEW", path: "/en/case-studies", locale: "en", entityId: top.id },
        { ...base, type: "PROJECT_VIEW", path: "/", locale: "fr", entityId: other.id },
      ],
    });

    const { analytics } = await getDashboardStats();
    expect(analytics.pageViews).toBe(4);
    expect(analytics.projectViews).toBe(3);
    expect(analytics.byPage).toEqual([
      { page: "/", fr: 1, en: 1 },
      { page: "/cas-clients", fr: 0, en: 0 },
      { page: "/tarification", fr: 1, en: 1 },
    ]);
    expect(analytics.topProjects).toEqual([
      { id: top.id, title: "projet-top", views: 2 },
      { id: other.id, title: "projet-autre", views: 1 },
    ]);
  });
});

