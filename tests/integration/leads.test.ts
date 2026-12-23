import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as exportLeads } from "@/app/api/admin/leads/export/route";
import { POST as createLead } from "@/app/api/leads/route";
import { defaultRoi } from "@/lib/content";
import { buildProposalSnapshot, hourlyCostBounds, type ProposalInput } from "@/lib/pricing";
import { buildRoiSnapshot } from "@/lib/roi";
import { updateLeadAction } from "@/server/actions/leads";
import { getLeadDetail } from "@/server/admin-data";
import { getPrisma } from "@/server/db";
import { verifySignature } from "@/server/webhook";
import { createUser, form, idle, jsonRequest, loginAs } from "./fixtures";
import { flushAfter } from "./next-runtime";

const validLead = {
  name: "Julie Martin",
  email: "Julie@Kortex-Test.invalid",
  company: "Négoce Duval",
  phone: "+33 6 00 00 00 00",
  message: "Besoin d'un audit Odoo",
  type: "DIAGNOSTIC",
  consent: true,
};

let ipCounter = 0;
/** Une IP de documentation (RFC 5737) par test : le rate limit mémoire ne déborde pas d'un test à l'autre. */
function freshIp() {
  ipCounter += 1;
  return `203.0.113.${ipCounter}`;
}

const WEBHOOK_SECRET = "integration-webhook-secret-0123456789abcdef";

async function enableWebhook() {
  await getPrisma().webhookConfig.create({
    data: { id: "default", url: "https://hooks.kortex-test.invalid/lead", secret: WEBHOOK_SECRET, enabled: true },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("POST /api/leads", () => {
  it("crée un lead NEW avec consentement horodaté (201)", async () => {
    const response = await createLead(jsonRequest("/api/leads", validLead, { "x-forwarded-for": freshIp() }));
    expect(response.status).toBe(201);
    const { id } = (await response.json()) as { id: string };
    const lead = await getPrisma().lead.findUniqueOrThrow({ where: { id } });
    expect(lead.status).toBe("NEW");
    expect(lead.email).toBe("julie@kortex-test.invalid");
    expect(lead.consentAt).toBeInstanceOf(Date);
  });

  it("refuse un payload invalide (400) sans rien enregistrer", async () => {
    const response = await createLead(
      jsonRequest("/api/leads", { ...validLead, email: "pas-un-email", consent: false }, { "x-forwarded-for": freshIp() }),
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: string; fields: Record<string, string[]> };
    expect(body.error).toBe("VALIDATION_ERROR");
    expect(Object.keys(body.fields)).toEqual(expect.arrayContaining(["email", "consent"]));
    expect(await getPrisma().lead.count()).toBe(0);
  });

  it("refuse une clé inconnue (schéma strict)", async () => {
    const response = await createLead(jsonRequest("/api/leads", { ...validLead, status: "QUALIFIED" }, { "x-forwarded-for": freshIp() }));
    expect(response.status).toBe(400);
  });

  it("répond 201 au champ piège sans enregistrer", async () => {
    const response = await createLead(jsonRequest("/api/leads", { ...validLead, website: "spam.example" }, { "x-forwarded-for": freshIp() }));
    expect(response.status).toBe(201);
    expect(await getPrisma().lead.count()).toBe(0);
  });

  it("refuse une origine étrangère (403)", async () => {
    const response = await createLead(
      jsonRequest("/api/leads", validLead, { "x-forwarded-for": freshIp(), origin: "https://autre-site.invalid" }),
    );
    expect(response.status).toBe(403);
  });

  it("limite à 5 envois par IP sur 15 minutes : la 6e requête reçoit 429", async () => {
    const ip = freshIp();
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const response = await createLead(
        jsonRequest("/api/leads", { ...validLead, email: `lead${attempt}@kortex-test.invalid` }, { "x-forwarded-for": ip }),
      );
      statuses.push(response.status);
      if (response.status === 429) expect(Number(response.headers.get("retry-after"))).toBeGreaterThan(0);
    }
    expect(statuses).toEqual([201, 201, 201, 201, 201, 429]);
    expect(await getPrisma().lead.count()).toBe(5);

    const otherIp = await createLead(jsonRequest("/api/leads", validLead, { "x-forwarded-for": freshIp() }));
    expect(otherIp.status).toBe(201);
  });
});

describe("webhook du lead", () => {
  it("envoie un événement signé, vérifiable avec le format timestamp.corps", async () => {
    await enableWebhook();
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const response = await createLead(jsonRequest("/api/leads", validLead, { "x-forwarded-for": freshIp() }));
    expect(response.status).toBe(201);
    await flushAfter();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init.headers);
    const body = String(init.body);
    expect(url).toBe("https://hooks.kortex-test.invalid/lead");
    expect(headers.get("x-kortex-event")).toBe("lead.created");
    expect(verifySignature(WEBHOOK_SECRET, headers.get("x-kortex-timestamp") ?? "", body, headers.get("x-kortex-signature") ?? "")).toBe(true);
    expect(JSON.parse(body)).toMatchObject({ event: "lead.created", email: "julie@kortex-test.invalid", type: "DIAGNOSTIC" });
  });

  it("conserve le lead si le récepteur répond 500", async () => {
    await enableWebhook();
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 500 })));
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await createLead(jsonRequest("/api/leads", validLead, { "x-forwarded-for": freshIp() }));
    await flushAfter();

    expect(response.status).toBe(201);
    expect(await getPrisma().lead.count()).toBe(1);
    expect(errorLog).toHaveBeenCalledWith("[webhook] delivery failed", expect.objectContaining({ status: 500 }));
    errorLog.mockRestore();
  });

  it("n'émet aucun appel si le webhook est désactivé", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await createLead(jsonRequest("/api/leads", validLead, { "x-forwarded-for": freshIp() }));
    await flushAfter();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("origine et estimation ROI du lead", () => {
  const context = { sourcePath: "/en/pricing", sourceCta: "pricing:pme", locale: "en", roi: { collaborators: 999, hoursPerWeek: 6 } };

  it("enregistre la page source et recalcule l'estimation avec la RoiConfig (bornée)", async () => {
    const response = await createLead(jsonRequest("/api/leads", { ...validLead, ...context }, { "x-forwarded-for": freshIp() }));
    expect(response.status).toBe(201);
    const { id } = (await response.json()) as { id: string };
    const lead = await getPrisma().lead.findUniqueOrThrow({ where: { id } });
    expect(lead).toMatchObject({ sourcePath: "/en/pricing", sourceCta: "pricing:pme", locale: "en" });
    const expected = buildRoiSnapshot({ collaborators: 999, hoursPerWeek: 6 }, defaultRoi);
    expect(expected.collaborators).toBe(defaultRoi.maxCollaborators);
    expect(lead.roiSnapshot).toEqual(expected);
  });

  it("reste facultatif : sans contexte, les champs restent vides", async () => {
    const response = await createLead(jsonRequest("/api/leads", validLead, { "x-forwarded-for": freshIp() }));
    const { id } = (await response.json()) as { id: string };
    const lead = await getPrisma().lead.findUniqueOrThrow({ where: { id } });
    expect(lead).toMatchObject({ sourcePath: null, sourceCta: null, locale: null, roiSnapshot: null });
  });

  it("refuse une page source hors liste blanche, un bouton invalide ou un résultat ROI fourni par le client", async () => {
    const cases = [
      { sourcePath: "/admin" },
      { sourceCta: "Bouton <script>" },
      { locale: "de" },
      { roi: { collaborators: 5, hoursPerWeek: 4, annualHoursSaved: 999999 } },
    ];
    for (const extra of cases) {
      const response = await createLead(jsonRequest("/api/leads", { ...validLead, ...extra }, { "x-forwarded-for": freshIp() }));
      expect(response.status).toBe(400);
    }
    expect(await getPrisma().lead.count()).toBe(0);
  });

  it("transmet l'origine et l'estimation dans le webhook signé", async () => {
    await enableWebhook();
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await createLead(jsonRequest("/api/leads", { ...validLead, ...context }, { "x-forwarded-for": freshIp() }));
    await flushAfter();
    const payload = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(payload).toMatchObject({
      sourcePath: "/en/pricing",
      sourceCta: "pricing:pme",
      locale: "en",
      roiSnapshot: { collaborators: defaultRoi.maxCollaborators, hoursPerWeek: 6 },
    });
  });
});

describe("devise et cadrage tarifaire du lead", () => {
  const proposalContext = {
    sourcePath: "/tarification",
    sourceCta: "pricing:pme",
    locale: "fr",
    currency: "MGA",
    proposal: { planId: "pme", billing: "annual", users: 12, hourlyCost: 900_000, tools: ["crm", "ipaas"], services: ["odoo"] },
  };

  it("enregistre la devise et recalcule la proposition côté serveur (bornée)", async () => {
    const response = await createLead(
      jsonRequest("/api/leads", { ...validLead, ...proposalContext }, { "x-forwarded-for": freshIp() }),
    );
    expect(response.status).toBe(201);
    const { id } = (await response.json()) as { id: string };
    const lead = await getPrisma().lead.findUniqueOrThrow({ where: { id } });
    expect(lead.type).toBe("DIAGNOSTIC");
    expect(lead.currency).toBe("MGA");
    const expected = buildProposalSnapshot({ ...proposalContext.proposal, currency: "MGA" } as ProposalInput);
    expect(expected.hourlyCost).toBe(hourlyCostBounds.MGA.max);
    expect(lead.proposalSnapshot).toEqual(expected);
    expect(lead.roiSnapshot).toBeNull();
  });

  it("refuse une devise inconnue ou un prix fourni par le client", async () => {
    const cases = [
      { ...proposalContext, currency: "GBP" },
      { ...proposalContext, proposal: { ...proposalContext.proposal, monthlyPrice: 1 } },
      { ...proposalContext, proposal: { ...proposalContext.proposal, planId: "gold" } },
    ];
    for (const extra of cases) {
      const response = await createLead(jsonRequest("/api/leads", { ...validLead, ...extra }, { "x-forwarded-for": freshIp() }));
      expect(response.status).toBe(400);
    }
    expect(await getPrisma().lead.count()).toBe(0);
  });

  it("transmet la devise et la proposition dans le webhook, la fiche et l'export CSV", async () => {
    await enableWebhook();
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await createLead(
      jsonRequest("/api/leads", { ...validLead, ...proposalContext, currency: "USD" }, { "x-forwarded-for": freshIp() }),
    );
    const { id } = (await response.json()) as { id: string };
    await flushAfter();
    const payload = JSON.parse(String(fetchMock.mock.calls[0][1].body));
    expect(payload).toMatchObject({ currency: "USD", proposalSnapshot: { planId: "pme", currency: "USD", monthlyPrice: 490 } });
    vi.unstubAllGlobals();

    const detail = await getLeadDetail(id);
    expect(detail?.proposalSnapshot).toMatchObject({ planId: "pme", billing: "annual", currency: "USD" });

    await loginAs(await createUser("EDITOR", "Éditrice devise"));
    const csv = await (await exportLeads(new Request(`http://localhost/api/admin/leads/export?id=${id}`))).text();
    const [header, row] = csv.trim().split("\r\n");
    expect(header).toContain("Devise");
    expect(header).toContain("Formule");
    expect(row).toContain("USD");
    expect(row).toContain("Croissance");
  });
});

describe("fiche lead admin", () => {
  it("expose l'historique des mises à jour et exporte la fiche seule en CSV", async () => {
    const editor = await createUser("EDITOR", "Éditrice fiche");
    await loginAs(editor);
    const prisma = getPrisma();
    const lead = await prisma.lead.create({
      data: {
        name: "Fiche Test",
        email: "fiche@kortex-test.invalid",
        company: "Atelier Test",
        type: "AUDIT",
        consentAt: new Date(),
        sourcePath: "/tarification",
        roiSnapshot: buildRoiSnapshot({ collaborators: 10, hoursPerWeek: 5 }, defaultRoi),
      },
    });
    await prisma.lead.create({
      data: { name: "Autre", email: "autre@kortex-test.invalid", company: "Autre", type: "DIAGNOSTIC", consentAt: new Date() },
    });

    const update = await updateLeadAction(idle, form({ id: lead.id, status: "CONTACTED", internalNotes: "Rappel lundi" }));
    expect(update.status).toBe("success");

    const detail = await getLeadDetail(lead.id);
    expect(detail).toMatchObject({ status: "CONTACTED", internalNotes: "Rappel lundi", sourcePath: "/tarification" });
    expect(detail?.roiSnapshot?.annualHoursSaved).toBe(buildRoiSnapshot({ collaborators: 10, hoursPerWeek: 5 }, defaultRoi).annualHoursSaved);
    expect(detail?.history).toEqual([
      expect.objectContaining({ action: "lead.update", actor: "Éditrice fiche", details: expect.objectContaining({ from: "NEW", to: "CONTACTED" }) }),
    ]);
    expect(await getLeadDetail("inexistant")).toBeNull();

    const response = await exportLeads(new Request(`http://localhost/api/admin/leads/export?id=${lead.id}`));
    expect(response.status).toBe(200);
    const csv = await response.text();
    const lines = csv.trim().split("\r\n");
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("Page source");
    expect(lines[0]).toContain("ROI heures économisées / an");
    expect(lines[1]).toContain("fiche@kortex-test.invalid");
    expect(lines[1]).toContain("/tarification");
    expect(response.headers.get("content-disposition")).toMatch(/kortex-lead-/);
  });
});

