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
