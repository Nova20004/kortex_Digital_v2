import { afterEach, describe, expect, it, vi } from "vitest";
import { POST as createLead } from "@/app/api/leads/route";
import { getPrisma } from "@/server/db";
import { verifySignature } from "@/server/webhook";
import { jsonRequest } from "./fixtures";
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
