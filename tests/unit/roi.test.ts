import { describe, expect, it } from "vitest";
import { defaultRoi } from "@/lib/content";
import { computeAnnualHoursSaved } from "@/lib/roi";
import { roiConfigSchema } from "@/server/schemas";

const base = { weeksPerYear: 47, coefficient: 0.6 };

describe("computeAnnualHoursSaved", () => {
  it("restitue l'exemple de référence avec les valeurs par défaut (5 x 8 x 47 x 0,60)", () => {
    expect(computeAnnualHoursSaved({ collaborators: 5, hoursPerWeek: 8, ...base })).toBe(1128);
  });

  it("arrondit à l'entier le plus proche", () => {
    expect(computeAnnualHoursSaved({ collaborators: 1, hoursPerWeek: 1, weeksPerYear: 47, coefficient: 0.33 })).toBe(16);
    expect(computeAnnualHoursSaved({ collaborators: 1, hoursPerWeek: 1, weeksPerYear: 10, coefficient: 0.05 })).toBe(1);
  });

  it("avec un coefficient de 1, restitue collaborateurs x heures x semaines", () => {
    expect(computeAnnualHoursSaved({ collaborators: 3, hoursPerWeek: 7, weeksPerYear: 52, coefficient: 1 })).toBe(3 * 7 * 52);
  });

  it("couvre les bornes des sliders de la configuration par défaut", () => {
    const min = computeAnnualHoursSaved({
      collaborators: defaultRoi.minCollaborators,
      hoursPerWeek: defaultRoi.minHoursPerWeek,
      weeksPerYear: defaultRoi.weeksPerYear,
      coefficient: defaultRoi.coefficient,
    });
    const max = computeAnnualHoursSaved({
      collaborators: defaultRoi.maxCollaborators,
      hoursPerWeek: defaultRoi.maxHoursPerWeek,
      weeksPerYear: defaultRoi.weeksPerYear,
      coefficient: defaultRoi.coefficient,
    });
    expect(min).toBe(28);
    expect(max).toBe(56_400);
  });
});

describe("roiConfigSchema", () => {
  it("accepte la configuration par défaut", () => {
    expect(roiConfigSchema.safeParse(defaultRoi).success).toBe(true);
  });

  it("refuse un coefficient sous le plancher de 0,05", () => {
    expect(roiConfigSchema.safeParse({ ...defaultRoi, coefficient: 0.04 }).success).toBe(false);
  });

  it("refuse une valeur par défaut hors des bornes", () => {
    const result = roiConfigSchema.safeParse({ ...defaultRoi, defaultCollaborators: 80 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["defaultCollaborators"]);
  });

  it("refuse un minimum supérieur au maximum", () => {
    expect(roiConfigSchema.safeParse({ ...defaultRoi, minCollaborators: 60 }).success).toBe(false);
  });
});
