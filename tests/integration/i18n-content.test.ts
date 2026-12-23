import { describe, expect, it } from "vitest";
import { updateSiteContentAction } from "@/server/actions/content";
import { saveProjectAction } from "@/server/actions/projects";
import { getPrisma } from "@/server/db";
import { getLandingData } from "@/server/landing";
import { createUser, form, idle, loginAs } from "./fixtures";
import { captureRedirect } from "./next-runtime";

const quoteFields = (text: string) => ({
  key: "quote",
  "value.text": text,
  "value.author": "Author",
  "value.role": "Role",
});

describe("contenus par langue", () => {
  it("la version EN est éditée séparément et ne remplace pas le français", async () => {
    await loginAs(await createUser("EDITOR"));

    const en = await updateSiteContentAction(idle, form({ ...quoteFields("English quote from the admin."), locale: "en-US" }));
    expect(en.status).toBe("success");

    const enData = await getLandingData("en");
    const frData = await getLandingData("fr");
    expect(enData.content.quote.text).toBe("English quote from the admin.");
    expect(frData.content.quote.text).not.toBe("English quote from the admin.");
    expect(enData.content.hero.titleLine1).toBe("Run your company on");
    expect(frData.content.hero.titleLine1).toBe("Pilotez votre entreprise sur");
  });

  it("sans locale, l'enregistrement vise le français ; une locale inconnue est refusée", async () => {
    await loginAs(await createUser("EDITOR"));
    expect((await updateSiteContentAction(idle, form(quoteFields("Citation française.")))).status).toBe("success");
    expect(await getPrisma().siteContent.findFirst({ where: { key: "quote" } })).toMatchObject({ locale: "fr-FR" });

    const invalid = await updateSiteContentAction(idle, form({ ...quoteFields("Zitat."), locale: "de-DE" }));
    expect(invalid.status).toBe("error");
  });

  it("traduction EN d'un projet : appliquée sur /en, repli français pour les champs vides", async () => {
    await loginAs(await createUser("EDITOR"));
    await captureRedirect(() =>
      saveProjectAction(
        idle,
        form({
          title: "Projet bilingue",
          slug: "projet-bilingue",
          excerpt: "Résumé français.",
          content: "",
          category: "ODOO",
          status: "PUBLISHED",
          sortOrder: 1,
          "metrics.0.label": "Temps gagné",
          "metrics.0.value": "5 h",
          "en.title": "Bilingual project",
        }),
      ),
    );

    const stored = await getPrisma().project.findUniqueOrThrow({ where: { slug: "projet-bilingue" } });
    expect(stored.translations).toEqual({ en: { title: "Bilingual project" } });

    const [enProject] = (await getLandingData("en")).projects;
    expect(enProject).toMatchObject({ title: "Bilingual project", excerpt: "Résumé français." });
    expect(enProject.metrics).toEqual([{ label: "Temps gagné", value: "5 h" }]);
    expect((await getLandingData("fr")).projects[0].title).toBe("Projet bilingue");
  });
});
