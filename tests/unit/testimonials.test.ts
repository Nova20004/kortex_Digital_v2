import { describe, expect, it } from "vitest";
import { defaultRoi } from "@/lib/content";
import { buildRoiSnapshot, parseRoiSnapshot } from "@/lib/roi";
import {
  averageSatisfaction,
  initials,
  localizeTestimonial,
  quoteAsTestimonial,
  rotateIndex,
  withQuoteTranslation,
  type TestimonialRecord,
} from "@/lib/testimonials";

const record: TestimonialRecord = {
  id: "t1",
  quote: "Citation française",
  author: "Claire Martin",
  role: null,
  company: "Négoce Duval",
  satisfaction: 92,
  category: "N8N",
  translations: { en: { quote: "English quote", company: "  " } },
};

describe("retours clients", () => {
  it("localise en anglais champ par champ, avec repli sur le français", () => {
    expect(localizeTestimonial(record, "fr")).toMatchObject({ quote: "Citation française", role: "", company: "Négoce Duval" });
    expect(localizeTestimonial(record, "en")).toMatchObject({ quote: "English quote", role: "", company: "Négoce Duval" });
    expect(localizeTestimonial({ ...record, translations: "invalide" }, "en").quote).toBe("Citation française");
  });

  it("convertit la citation de secours et calcule la satisfaction moyenne", () => {
    const fallback = quoteAsTestimonial({ text: "Texte", author: "Direction", role: "PME" });
    expect(fallback).toMatchObject({ id: "landing-quote", quote: "Texte", company: "PME", role: "" });
    expect(averageSatisfaction([{ satisfaction: 90 }, { satisfaction: 95 }])).toBe(93);
    expect(averageSatisfaction([])).toBe(0);
  });

  it("traduit le retour repris de la citation tant qu'aucune traduction n'est saisie", () => {
    const quote = { text: "English text", author: "Head of operations", role: "B2B SME" };
    const migrated = { ...record, id: "landing-quote", translations: null };
    expect(localizeTestimonial(withQuoteTranslation(migrated, quote), "en")).toMatchObject({ quote: "English text", company: "B2B SME" });
    expect(withQuoteTranslation(record, quote)).toBe(record);
    expect(withQuoteTranslation({ ...migrated, translations: { en: { quote: "Saisie admin" } } }, quote).translations).toEqual({
      en: { quote: "Saisie admin" },
    });
  });

  it("fait tourner l'index de façon circulaire", () => {
    expect(rotateIndex(0, 3)).toBe(1);
    expect(rotateIndex(2, 3)).toBe(0);
    expect(rotateIndex(0, 3, -1)).toBe(2);
    expect(rotateIndex(4, 0)).toBe(0);
    expect(initials("claire  martin dupont")).toBe("CM");
  });
});

describe("snapshot ROI", () => {
  it("borne la saisie aux limites du simulateur et recalcule le résultat", () => {
    const snapshot = buildRoiSnapshot({ collaborators: 500, hoursPerWeek: 0 }, defaultRoi);
    expect(snapshot.collaborators).toBe(defaultRoi.maxCollaborators);
    expect(snapshot.hoursPerWeek).toBe(defaultRoi.minHoursPerWeek);
    expect(snapshot.annualHoursSaved).toBe(
      Math.round(defaultRoi.maxCollaborators * defaultRoi.minHoursPerWeek * defaultRoi.weeksPerYear * defaultRoi.coefficient),
    );
  });

  it("relit un snapshot stocké et rejette les valeurs incomplètes", () => {
    const snapshot = buildRoiSnapshot({ collaborators: 10, hoursPerWeek: 5 }, defaultRoi);
    expect(parseRoiSnapshot(snapshot)).toEqual(snapshot);
    expect(parseRoiSnapshot({ ...snapshot, annualHoursSaved: "12" })).toBeNull();
    expect(parseRoiSnapshot(null)).toBeNull();
  });
});
