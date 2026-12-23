"use client";

import { useState } from "react";
import { FormMessage, SubmitButton, TextField, useActionForm } from "@/components/admin/FormControls";
import type { RoiSettings } from "@/lib/content";
import { formatFr } from "@/lib/motion";
import { computeAnnualHoursSaved } from "@/lib/roi";
import { updateRoiConfigAction } from "@/server/actions/content";

type FieldDef = { name: keyof RoiSettings; label: string; min: number; max: number; step?: number | "any"; hint?: string };

const groups: { title: string; fields: FieldDef[] }[] = [
  {
    title: "Calcul",
    fields: [
      { name: "coefficient", label: "Part automatisable", min: 0.05, max: 1, step: 0.005, hint: "Entre 0,05 et 1 (0,6 = 60 % du temps manuel récupéré)." },
      { name: "weeksPerYear", label: "Semaines travaillées par an", min: 1, max: 52 },
    ],
  },
  {
    title: "Curseur collaborateurs",
    fields: [
      { name: "minCollaborators", label: "Minimum", min: 1, max: 1000 },
      { name: "defaultCollaborators", label: "Valeur par défaut", min: 1, max: 1000 },
      { name: "maxCollaborators", label: "Maximum", min: 1, max: 1000 },
    ],
  },
  {
    title: "Curseur heures manuelles / semaine",
    fields: [
      { name: "minHoursPerWeek", label: "Minimum", min: 1, max: 60 },
      { name: "defaultHoursPerWeek", label: "Valeur par défaut", min: 1, max: 60 },
      { name: "maxHoursPerWeek", label: "Maximum", min: 1, max: 60 },
    ],
  },
];

export function RoiConfigForm({ initial, editable }: { initial: RoiSettings; editable: boolean }) {
  const { state, pending, onSubmit, formRef } = useActionForm(updateRoiConfigAction);
  const [draft, setDraft] = useState<Record<keyof RoiSettings, string>>(
    () => Object.fromEntries(Object.entries(initial).map(([key, value]) => [key, String(value)])) as Record<keyof RoiSettings, string>,
  );
  const fields = state.fields ?? {};

  const toNumber = (value: string) => Number(value.replace(",", "."));
  const preview = computeAnnualHoursSaved({
    collaborators: toNumber(draft.defaultCollaborators),
    hoursPerWeek: toNumber(draft.defaultHoursPerWeek),
    weeksPerYear: toNumber(draft.weeksPerYear),
    coefficient: toNumber(draft.coefficient),
  });

  return (
    <form ref={formRef} onSubmit={onSubmit}>
      <fieldset disabled={!editable} className="grid gap-5">
        <legend className="sr-only">Paramètres du simulateur ROI</legend>
        {groups.map((group) => (
          <fieldset key={group.title} className="rounded-2xl border border-[var(--color-border)] p-4">
            <legend className="px-1 text-sm font-semibold">{group.title}</legend>
            <div className={group.fields.length === 3 ? "grid gap-3 sm:grid-cols-3" : "grid gap-3 sm:grid-cols-2"}>
              {group.fields.map((field) => (
                <TextField
                  key={field.name}
                  id={`roi-${field.name}`}
                  name={field.name}
                  label={field.label}
                  type="number"
                  inputMode={field.name === "coefficient" ? "decimal" : "numeric"}
                  min={field.min}
                  max={field.max}
                  step={field.step ?? 1}
                  required
                  hint={field.hint}
                  defaultValue={draft[field.name]}
                  error={fields[field.name]}
                  onChange={(value) => setDraft((current) => ({ ...current, [field.name]: value }))}
                />
              ))}
            </div>
          </fieldset>
        ))}

        <div className="paper-grid flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] px-4 py-3">
          <p className="text-sm text-[var(--color-text-muted)]">Résultat affiché par défaut sur la page d&apos;accueil</p>
          <p className="font-[family-name:var(--font-hand)] text-3xl font-bold text-[var(--color-emerald)]" aria-live="polite">
            {Number.isFinite(preview) && preview >= 0 ? `${formatFr(preview)} heures / an` : "Valeurs incomplètes"}
          </p>
        </div>

        {editable ? (
          <div>
            <SubmitButton pending={pending}>Enregistrer le simulateur</SubmitButton>
          </div>
        ) : null}
        <FormMessage status={state.status} message={state.message} />
      </fieldset>
    </form>
  );
}
