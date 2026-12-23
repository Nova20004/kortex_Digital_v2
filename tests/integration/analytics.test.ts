import { describe, expect, it } from "vitest";
import { POST as track } from "@/app/api/analytics/route";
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
