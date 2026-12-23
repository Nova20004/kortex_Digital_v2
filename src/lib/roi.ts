import type { RoiSettings } from "@/lib/content";

export function computeAnnualHoursSaved(input: {
  collaborators: number;
  hoursPerWeek: number;
  weeksPerYear: number;
  coefficient: number;
}): number {
  const raw =
    input.collaborators * input.hoursPerWeek * input.weeksPerYear * input.coefficient;
  return Math.round(raw);
}

/** Estimation du simulateur jointe à une demande, figée avec les paramètres en vigueur à l'envoi. */
export type RoiSnapshot = {
  collaborators: number;
  hoursPerWeek: number;
  weeksPerYear: number;
  coefficient: number;
  annualHoursSaved: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Saisie bornée aux limites du simulateur ; le résultat est toujours recalculé, jamais repris du client. */
export function buildRoiSnapshot(
  input: { collaborators: number; hoursPerWeek: number },
  settings: RoiSettings,
): RoiSnapshot {
  const collaborators = Math.round(clamp(input.collaborators, settings.minCollaborators, settings.maxCollaborators));
  const hoursPerWeek = Math.round(clamp(input.hoursPerWeek, settings.minHoursPerWeek, settings.maxHoursPerWeek));
  return {
    collaborators,
    hoursPerWeek,
    weeksPerYear: settings.weeksPerYear,
    coefficient: settings.coefficient,
    annualHoursSaved: computeAnnualHoursSaved({
      collaborators,
      hoursPerWeek,
      weeksPerYear: settings.weeksPerYear,
      coefficient: settings.coefficient,
    }),
  };
}

export function parseRoiSnapshot(value: unknown): RoiSnapshot | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const keys = ["collaborators", "hoursPerWeek", "weeksPerYear", "coefficient", "annualHoursSaved"] as const;
  if (!keys.every((key) => typeof record[key] === "number" && Number.isFinite(record[key]))) return null;
  return {
    collaborators: record.collaborators as number,
    hoursPerWeek: record.hoursPerWeek as number,
    weeksPerYear: record.weeksPerYear as number,
    coefficient: record.coefficient as number,
    annualHoursSaved: record.annualHoursSaved as number,
  };
}
