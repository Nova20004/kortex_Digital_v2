import { describe, expect, it } from "vitest";
import {
  deleteTestimonialAction,
  moveTestimonialAction,
  saveTestimonialAction,
  toggleTestimonialStatusAction,
} from "@/server/actions/testimonials";
import { FORBIDDEN_MESSAGE } from "@/server/admin-guard";
import { getPrisma } from "@/server/db";
import { getLandingData } from "@/server/landing";
import { createUser, form, idle, loginAs } from "./fixtures";
import { captureRedirect, runtime } from "./next-runtime";

const baseTestimonial = {
  author: "Claire Martin",
  role: "Responsable logistique",
  company: "Négoce Duval",
  quote: "Les commandes arrivent dans Odoo sans ressaisie, le stock est enfin juste.",
  satisfaction: 94,
  category: "ODOO",
  status: "DRAFT",
  sortOrder: 1,
};

const row = {
  author: "Auteur",
  company: "Entreprise",
  quote: "Une citation suffisamment longue.",
  satisfaction: 90,
  category: "ODOO" as const,
};

async function asEditor() {
  const editor = await createUser("EDITOR");
  await loginAs(editor);
  return editor;
}

function expectRevalidated() {
  expect(runtime.revalidatedTags).toEqual(expect.arrayContaining(["testimonials", "landing"]));
  expect(runtime.revalidatedPaths).toEqual(expect.arrayContaining(["/[lang]", "/sitemap.xml"]));
}

describe("CRUD retours clients + affichage public", () => {
  it("crée un brouillon invisible (repli sur la citation), puis le publie", async () => {
    await asEditor();
    const created = await captureRedirect(() => saveTestimonialAction(idle, form(baseTestimonial)));
    const testimonial = await getPrisma().testimonial.findFirstOrThrow();

    expect(created.redirect).toBe(`/admin/testimonials/${testimonial.id}?created=1`);
    expect(testimonial).toMatchObject({ status: "DRAFT", satisfaction: 94, publishedAt: null, translations: null });
    expectRevalidated();
    expect((await getLandingData("fr")).testimonials.map((item) => item.id)).toEqual(["landing-quote"]);

    const published = await toggleTestimonialStatusAction(idle, form({ id: testimonial.id }));
    expect(published).toEqual({ status: "success", message: "Retour client publié." });
    const [visible] = (await getLandingData("fr")).testimonials;
    expect(visible).toMatchObject({ id: testimonial.id, author: "Claire Martin", company: "Négoce Duval", satisfaction: 94 });

    const audit = await getPrisma().auditLog.findMany({ where: { entityType: "testimonial" }, orderBy: { createdAt: "asc" } });
    expect(audit.map((entry) => entry.action)).toEqual(["testimonial.create", "testimonial.publish"]);
  });

  it("applique la version anglaise champ par champ, avec repli sur le français", async () => {
    await asEditor();
    await captureRedirect(() =>
      saveTestimonialAction(
        idle,
        form({ ...baseTestimonial, status: "PUBLISHED", "en.quote": "Orders reach Odoo without re-keying.", "en.role": "" }),
      ),
    );
    const [en] = (await getLandingData("en")).testimonials;
    expect(en).toMatchObject({ quote: "Orders reach Odoo without re-keying.", role: "Responsable logistique", company: "Négoce Duval" });
    const [fr] = (await getLandingData("fr")).testimonials;
    expect(fr.quote).toBe(baseTestimonial.quote);
  });

  it("valide la satisfaction (0-100) et la longueur de la citation", async () => {
    await asEditor();
    const result = await saveTestimonialAction(idle, form({ ...baseTestimonial, satisfaction: 120, quote: "Court" }));
    expect(result.status).toBe("error");
    expect(result.fields?.satisfaction).toBeDefined();
    expect(result.fields?.quote).toBeDefined();
    expect(await getPrisma().testimonial.count()).toBe(0);
  });

  it("refuse toute modification à un VIEWER", async () => {
    const viewer = await createUser("VIEWER");
    await loginAs(viewer);
    const result = await saveTestimonialAction(idle, form(baseTestimonial));
    expect(result).toEqual({ status: "error", message: FORBIDDEN_MESSAGE });
    expect(await getPrisma().testimonial.count()).toBe(0);
  });

  it("ordonne les retours publiés, réordonne puis supprime", async () => {
    await asEditor();
    const prisma = getPrisma();
    const [a, b, draft] = await Promise.all([
      prisma.testimonial.create({ data: { ...row, author: "A", status: "PUBLISHED", sortOrder: 10, publishedAt: new Date() } }),
      prisma.testimonial.create({ data: { ...row, author: "B", status: "PUBLISHED", sortOrder: 20, publishedAt: new Date() } }),
      prisma.testimonial.create({ data: { ...row, author: "Brouillon", status: "DRAFT", sortOrder: 30 } }),
    ]);
    const authors = async () => (await getLandingData("fr")).testimonials.map((item) => item.author);
    expect(await authors()).toEqual(["A", "B"]);

    expect((await moveTestimonialAction(idle, form({ id: b.id, direction: "up" }))).status).toBe("success");
    expect(await authors()).toEqual(["B", "A"]);
    const ordered = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, sortOrder: true } });
    expect(ordered).toEqual([
      { id: b.id, sortOrder: 1 },
      { id: a.id, sortOrder: 2 },
      { id: draft.id, sortOrder: 3 },
    ]);

    expect(await deleteTestimonialAction(idle, form({ id: a.id }))).toEqual({ status: "success", message: "Retour client supprimé." });
    expect(await authors()).toEqual(["B"]);
    expect((await deleteTestimonialAction(idle, form({ id: a.id }))).status).toBe("error");
    expectRevalidated();
  });
});
