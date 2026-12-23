import { describe, expect, it } from "vitest";
import { GET as exportLeads } from "@/app/api/admin/leads/export/route";
import { saveProjectAction } from "@/server/actions/projects";
import { createUserAction, updateUserAction, updateWebhookSettingsAction } from "@/server/actions/settings";
import { FORBIDDEN_MESSAGE } from "@/server/admin-guard";
import { getPrisma } from "@/server/db";
import { createUser, form, idle, loginAs } from "./fixtures";
import { captureRedirect } from "./next-runtime";

const exportUrl = "http://localhost/api/admin/leads/export";

const validProject = {
  title: "Projet RBAC",
  slug: "projet-rbac",
  excerpt: "Résumé de test.",
  content: "",
  category: "ODOO",
  status: "DRAFT",
  sortOrder: 1,
};

async function seedLeads() {
  await getPrisma().lead.createMany({
    data: [
      { name: "Nouveau", email: "n@kortex-test.invalid", company: "A", type: "DIAGNOSTIC", consentAt: new Date() },
      { name: "Qualifié", email: "q@kortex-test.invalid", company: "B", type: "AUDIT", status: "QUALIFIED", consentAt: new Date() },
    ],
  });
}

describe("export CSV : 401 / 403 / 200", () => {
  it("refuse un visiteur anonyme avec 401", async () => {
    const response = await exportLeads(new Request(exportUrl));
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: "UNAUTHORIZED" });
  });

  it("refuse un VIEWER avec 403", async () => {
    await loginAs(await createUser("VIEWER"));
    const response = await exportLeads(new Request(exportUrl));
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "FORBIDDEN" });
  });

  it("autorise un EDITOR, avec en-têtes de téléchargement et filtre de statut", async () => {
    await seedLeads();
    await loginAs(await createUser("EDITOR"));
    const response = await exportLeads(new Request(`${exportUrl}?status=QUALIFIED`));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/csv; charset=utf-8");
    expect(response.headers.get("content-disposition")).toMatch(/^attachment; filename="kortex-leads-\d{4}-\d{2}-\d{2}\.csv"$/);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const csv = await response.text();
    expect(csv).toContain("Qualifié");
    expect(csv).not.toContain("n@kortex-test.invalid");
  });

  it("rejette un filtre invalide avec 400", async () => {
    await loginAs(await createUser("ADMIN"));
    const response = await exportLeads(new Request(`${exportUrl}?status=HACKED`));
    expect(response.status).toBe(400);
  });
});

describe("Server Actions : contrôle du rôle côté serveur", () => {
  it("redirige un visiteur sans session vers la connexion", async () => {
    const outcome = await captureRedirect(() => saveProjectAction(idle, form(validProject)));
    expect(outcome.redirect).toBe("/admin/login");
    expect(await getPrisma().project.count()).toBe(0);
  });

  it("refuse une mutation à un VIEWER et ne crée rien", async () => {
    await loginAs(await createUser("VIEWER"));
    const result = await saveProjectAction(idle, form(validProject));
    expect(result).toEqual({ status: "error", message: FORBIDDEN_MESSAGE });
    expect(await getPrisma().project.count()).toBe(0);
  });

  it("refuse les paramètres webhook et la gestion des comptes à un EDITOR", async () => {
    await loginAs(await createUser("EDITOR"));
    const webhook = await updateWebhookSettingsAction(idle, form({ url: "", secret: "", enabled: false }));
    expect(webhook.message).toBe(FORBIDDEN_MESSAGE);
    const user = await createUserAction(
      idle,
      form({ name: "Intrus", email: "intrus@kortex-test.invalid", role: "ADMIN", password: "long-enough-password" }),
    );
    expect(user.message).toBe(FORBIDDEN_MESSAGE);
    expect(await getPrisma().user.count({ where: { email: "intrus@kortex-test.invalid" } })).toBe(0);
    expect(await getPrisma().webhookConfig.count()).toBe(0);
  });

  it("invalide une session dont la version a été révoquée", async () => {
    const editor = await createUser("EDITOR");
    await loginAs(editor);
    await getPrisma().user.update({ where: { id: editor.id }, data: { sessionVersion: { increment: 1 } } });
    const outcome = await captureRedirect(() => saveProjectAction(idle, form(validProject)));
    expect(outcome.redirect).toBe("/admin/login");
  });

  it("relit le rôle en base : un EDITOR rétrogradé perd ses droits immédiatement", async () => {
    const editor = await createUser("EDITOR");
    await loginAs(editor);
    await getPrisma().user.update({ where: { id: editor.id }, data: { role: "VIEWER" } });
    const result = await saveProjectAction(idle, form(validProject));
    expect(result.message).toBe(FORBIDDEN_MESSAGE);
  });
});

describe("gestion des utilisateurs (ADMIN)", () => {
  it("crée un compte avec un mot de passe haché et l'audite sans secret", async () => {
    const admin = await createUser("ADMIN");
    await loginAs(admin);
    const result = await createUserAction(
      idle,
      form({ name: "Nina Editrice", email: "Nina@Kortex-Test.invalid", role: "EDITOR", password: "un-mot-de-passe-solide" }),
    );
    expect(result.status).toBe("success");
    const created = await getPrisma().user.findUniqueOrThrow({ where: { email: "nina@kortex-test.invalid" } });
    expect(created.role).toBe("EDITOR");
    expect(created.passwordHash).toMatch(/^\$argon2id\$/);
    const audit = await getPrisma().auditLog.findFirstOrThrow({ where: { action: "user.create" } });
    expect(JSON.stringify(audit.metadata)).not.toContain("un-mot-de-passe-solide");
  });

  it("refuse un email déjà utilisé et un mot de passe trop court", async () => {
    const admin = await createUser("ADMIN");
    await loginAs(admin);
    const duplicate = await createUserAction(idle, form({ name: "Doublon", email: admin.email, role: "VIEWER", password: "un-mot-de-passe-solide" }));
    expect(duplicate.fields?.email).toBe("Un compte existe déjà avec cet email.");
    const short = await createUserAction(idle, form({ name: "Court", email: "court@kortex-test.invalid", role: "VIEWER", password: "court" }));
    expect(short.fields?.password).toBeDefined();
  });

  it("empêche un administrateur de modifier son propre rôle", async () => {
    const admin = await createUser("ADMIN");
    await loginAs(admin);
    const result = await updateUserAction(idle, form({ id: admin.id, name: admin.name, role: "VIEWER" }));
    expect(result.message).toBe("Vous ne pouvez pas modifier votre propre rôle.");
  });

  it("change le rôle d'un autre compte et ferme ses sessions", async () => {
    const admin = await createUser("ADMIN");
    const viewer = await createUser("VIEWER");
    await loginAs(admin);
    const result = await updateUserAction(idle, form({ id: viewer.id, name: viewer.name, role: "EDITOR" }));
    expect(result.status).toBe("success");
    const updated = await getPrisma().user.findUniqueOrThrow({ where: { id: viewer.id } });
    expect(updated.role).toBe("EDITOR");
    expect(updated.sessionVersion).toBe(viewer.sessionVersion + 1);
  });
});
