import { describe, expect, it } from "vitest";
import { GET as exportLeads } from "@/app/api/admin/leads/export/route";
import { updateLeadAction } from "@/server/actions/leads";
import { saveProjectAction } from "@/server/actions/projects";
import { updateWebhookSettingsAction } from "@/server/actions/settings";
import { listAuditLog } from "@/server/admin-data";
import { logAudit } from "@/server/audit";
import { getPrisma } from "@/server/db";
import { createUser, form, idle, loginAs } from "./fixtures";
import { captureRedirect } from "./next-runtime";

const SECRET = "audit-test-secret-0123456789abcdefghijkl";

describe("journal d'audit", () => {
  it("masque les clés sensibles à l'écriture", async () => {
    const admin = await createUser("ADMIN");
    await logAudit({
      actorId: admin.id,
      action: "user.update",
      entityType: "user",
      metadata: { password: "x", nested: { apiToken: "y", secretKey: "z" }, role: "EDITOR" },
    });
    const entry = await getPrisma().auditLog.findFirstOrThrow();
    expect(entry.metadata).toEqual({
      password: "[redacted]",
      nested: { apiToken: "[redacted]", secretKey: "[redacted]" },
      role: "EDITOR",
    });
  });

  it("trace les mutations admin avec leur auteur", async () => {
    const editor = await createUser("EDITOR");
    await loginAs(editor);
    const lead = await getPrisma().lead.create({
      data: { name: "Lead", email: "lead@kortex-test.invalid", company: "Acme", type: "AUDIT", consentAt: new Date() },
    });

    await captureRedirect(() =>
      saveProjectAction(
        idle,
        form({ title: "Projet audité", slug: "projet-audite", excerpt: "x", content: "", category: "N8N", status: "DRAFT", sortOrder: 1 }),
      ),
    );
    await updateLeadAction(idle, form({ id: lead.id, status: "CONTACTED", internalNotes: "Rappeler jeudi" }));
    await exportLeads(new Request("http://localhost/api/admin/leads/export"));

    const entries = await getPrisma().auditLog.findMany({ orderBy: { createdAt: "asc" } });
    expect(entries.map((entry) => entry.action)).toEqual(["project.create", "lead.update", "lead.export"]);
    expect(entries.every((entry) => entry.actorId === editor.id)).toBe(true);
    expect(entries[1]).toMatchObject({ entityType: "lead", entityId: lead.id });
    expect(JSON.stringify(entries[1].metadata)).not.toContain("Rappeler jeudi");
  });

  it("n'écrit jamais le secret du webhook dans le journal, et le conserve s'il est laissé vide", async () => {
    const admin = await createUser("ADMIN");
    await loginAs(admin);
    const url = "https://hooks.kortex-test.invalid/lead";

    const first = await updateWebhookSettingsAction(idle, form({ url, secret: SECRET, enabled: true }));
    expect(first.status).toBe("success");
    const second = await updateWebhookSettingsAction(idle, form({ url, secret: "", enabled: true }));
    expect(second.status).toBe("success");

    const config = await getPrisma().webhookConfig.findUniqueOrThrow({ where: { id: "default" } });
    expect(config).toMatchObject({ url, secret: SECRET, enabled: true });

    const entries = await getPrisma().auditLog.findMany({ where: { action: "webhook.update" }, orderBy: { createdAt: "asc" } });
    expect(entries).toHaveLength(2);
    expect(entries.map((entry) => entry.metadata)).toEqual([
      { host: "hooks.kortex-test.invalid", enabled: true, rotated: true },
      { host: "hooks.kortex-test.invalid", enabled: true, rotated: false },
    ]);
    expect(JSON.stringify(entries)).not.toContain(SECRET);
  });

  it("refuse d'activer le webhook sans URL https ni secret", async () => {
    await loginAs(await createUser("ADMIN"));
    const noUrl = await updateWebhookSettingsAction(idle, form({ url: "", secret: SECRET, enabled: true }));
    expect(noUrl.fields?.url).toBeDefined();
    const http = await updateWebhookSettingsAction(idle, form({ url: "http://hooks.kortex-test.invalid", secret: SECRET, enabled: true }));
    expect(http.fields?.url).toBe("URL https attendue");
    const noSecret = await updateWebhookSettingsAction(idle, form({ url: "https://hooks.kortex-test.invalid", secret: "", enabled: true }));
    expect(noSecret.fields?.secret).toBe("Un secret est requis pour activer le webhook.");
    const shortSecret = await updateWebhookSettingsAction(idle, form({ url: "https://hooks.kortex-test.invalid", secret: "court", enabled: true }));
    expect(shortSecret.fields?.secret).toBeDefined();
    expect(await getPrisma().auditLog.count({ where: { action: "webhook.update" } })).toBe(0);
  });

  it("masque à nouveau secrets et emails à l'affichage", async () => {
    const admin = await createUser("ADMIN", "Alice Admin");
    await getPrisma().auditLog.create({
      data: {
        actorId: admin.id,
        action: "lead.export",
        entityType: "lead",
        metadata: { q: "julie.martin@kortex-test.invalid", token: "brut-en-base", count: 3 },
      },
    });
    const { items, total } = await listAuditLog({ page: 1 });
    expect(total).toBe(1);
    expect(items[0]).toMatchObject({ action: "lead.export", actor: "Alice Admin" });
    expect(items[0].details).toEqual({ q: "j***@kortex-test.invalid", token: "[redacted]", count: "3" });

    const filtered = await listAuditLog({ page: 1, entityType: "project" });
    expect(filtered.total).toBe(0);
  });
});
