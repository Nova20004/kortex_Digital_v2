import { describe, expect, it } from "vitest";
import {
  deleteProjectAction,
  moveProjectAction,
  saveProjectAction,
  toggleProjectStatusAction,
} from "@/server/actions/projects";
import { getPrisma } from "@/server/db";
import { getLandingData } from "@/server/landing";
import { createUser, form, idle, loginAs } from "./fixtures";
import { captureRedirect, runtime } from "./next-runtime";

const baseProject = {
  title: "Agent IA de relance",
  slug: "agent-ia-relance",
  excerpt: "Relances commerciales automatisées.",
  content: "Détail interne.",
  category: "AI",
  status: "DRAFT",
  sortOrder: 1,
  coverImage: "/images/projects/n8n-agent.svg",
  "metrics.0.label": "Temps gagné",
  "metrics.0.value": "6 h / semaine",
};

const projectRow = {
  title: baseProject.title,
  slug: baseProject.slug,
  excerpt: baseProject.excerpt,
  content: baseProject.content,
  coverImage: baseProject.coverImage,
  category: "AI" as const,
  metrics: [],
  sortOrder: 1,
};

async function asEditor() {
  const editor = await createUser("EDITOR");
  await loginAs(editor);
  return editor;
}

function expectLandingRevalidated() {
  expect(runtime.revalidatedTags).toEqual(expect.arrayContaining(["projects", "landing"]));
  expect(runtime.revalidatedPaths).toEqual(expect.arrayContaining(["/[lang]", "/sitemap.xml"]));
}

async function publicSlugs() {
  const data = await getLandingData("fr");
  return data.projects.map((project) => project.slug);
}

describe("CRUD projets + revalidation", () => {
  it("crée un brouillon invisible sur la page publique, puis le publie", async () => {
    const editor = await asEditor();
    const created = await captureRedirect(() => saveProjectAction(idle, form(baseProject)));
    const project = await getPrisma().project.findUniqueOrThrow({ where: { slug: "agent-ia-relance" } });

    expect(created.redirect).toBe(`/admin/projects/${project.id}?created=1`);
    expect(project).toMatchObject({ status: "DRAFT", category: "AI", authorId: editor.id, publishedAt: null });
    expect(project.metrics).toEqual([{ label: "Temps gagné", value: "6 h / semaine" }]);
    expectLandingRevalidated();
    expect(await publicSlugs()).not.toContain("agent-ia-relance");

    runtime.revalidatedTags.length = 0;
    runtime.revalidatedPaths.length = 0;
    const published = await toggleProjectStatusAction(idle, form({ id: project.id }));
    expect(published).toEqual({ status: "success", message: "Projet publié." });
    expectLandingRevalidated();
    const after = await getPrisma().project.findUniqueOrThrow({ where: { id: project.id } });
    expect(after.status).toBe("PUBLISHED");
    expect(after.publishedAt).toBeInstanceOf(Date);
    expect(await publicSlugs()).toContain("agent-ia-relance");
  });

  it("met à jour un projet existant et conserve sa date de publication", async () => {
    await asEditor();
    const publishedAt = new Date("2026-01-01T00:00:00Z");
    const project = await getPrisma().project.create({
      data: { ...projectRow, category: "ODOO", status: "PUBLISHED", publishedAt },
      select: { id: true },
    });
    const result = await saveProjectAction(
      idle,
      form({ ...baseProject, id: project.id, title: "Titre modifié", category: "ODOO", status: "PUBLISHED" }),
    );
    expect(result).toEqual({ status: "success", message: "Projet enregistré." });
    const updated = await getPrisma().project.findUniqueOrThrow({ where: { id: project.id } });
    expect(updated.title).toBe("Titre modifié");
    expect(updated.publishedAt).toEqual(publishedAt);
    expectLandingRevalidated();
  });

  it("refuse un slug déjà utilisé, un slug non kebab-case et une image absente", async () => {
    await asEditor();
    await captureRedirect(() => saveProjectAction(idle, form(baseProject)));

    const duplicate = await saveProjectAction(idle, form({ ...baseProject, title: "Autre" }));
    expect(duplicate.fields?.slug).toBe("Ce slug est déjà utilisé.");

    const invalidSlug = await saveProjectAction(idle, form({ ...baseProject, slug: "Pas Un Slug" }));
    expect(invalidSlug.fields?.slug).toBeDefined();

    const missingImage = await saveProjectAction(idle, form({ ...baseProject, slug: "autre-slug", coverImage: "/images/absente.png" }));
    expect(missingImage.fields?.coverImage).toBe("Fichier introuvable dans public/.");

    const traversal = await saveProjectAction(idle, form({ ...baseProject, slug: "autre-slug", coverImage: "/../package.json" }));
    expect(traversal.fields?.coverImage).toBe("Chemin d'image invalide.");

    const remote = await saveProjectAction(
      idle,
      form({ ...baseProject, slug: "autre-slug", coverImage: "https://images.not-allowed.invalid/cover.png" }),
    );
    expect(remote.fields?.coverImage).toMatch(/^Domaine non autorisé/);
    expect(await getPrisma().project.count()).toBe(1);
  });

  it("réordonne les projets et renumérote de 1 à n", async () => {
    await asEditor();
    const prisma = getPrisma();
    const [a, b, c] = await Promise.all(
      ["a", "b", "c"].map((slug, index) =>
        prisma.project.create({
          data: { title: slug, slug: `projet-${slug}`, excerpt: "x", content: "", category: "ODOO", metrics: [], sortOrder: (index + 1) * 10 },
        }),
      ),
    );
    const result = await moveProjectAction(idle, form({ id: c.id, direction: "up" }));
    expect(result.status).toBe("success");
    const ordered = await prisma.project.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, sortOrder: true } });
    expect(ordered).toEqual([
      { id: a.id, sortOrder: 1 },
      { id: c.id, sortOrder: 2 },
      { id: b.id, sortOrder: 3 },
    ]);
    expectLandingRevalidated();
  });

  it("supprime un projet publié : il disparaît de la base et de la page publique", async () => {
    await asEditor();
    const project = await getPrisma().project.create({
      data: { ...projectRow, status: "PUBLISHED", publishedAt: new Date() },
      select: { id: true },
    });
    expect(await publicSlugs()).toContain("agent-ia-relance");

    const result = await deleteProjectAction(idle, form({ id: project.id }));
    expect(result).toEqual({ status: "success", message: "Projet supprimé." });
    expect(await getPrisma().project.count()).toBe(0);
    expect(await publicSlugs()).not.toContain("agent-ia-relance");
    expectLandingRevalidated();

    const again = await deleteProjectAction(idle, form({ id: project.id }));
    expect(again.status).toBe("error");
  });
});
