"use client";

import { FormMessage, SelectField, SubmitButton, TextAreaField, useActionForm } from "@/components/admin/FormControls";
import { leadStatusLabels } from "@/components/admin/labels";
import { updateLeadAction } from "@/server/actions/leads";

export function LeadStatusForm({
  id,
  status,
  internalNotes,
  rows = 5,
}: {
  id: string;
  status: keyof typeof leadStatusLabels;
  internalNotes: string;
  rows?: number;
}) {
  const { state, pending, onSubmit, formRef } = useActionForm(updateLeadAction);

  return (
    <form ref={formRef} onSubmit={onSubmit} className="grid content-start gap-3">
      <input type="hidden" name="id" value={id} />
      <SelectField
        id={`status-${id}`}
        name="status"
        label="Statut"
        defaultValue={status}
        error={state.fields?.status}
        options={Object.entries(leadStatusLabels).map(([value, label]) => ({ value, label }))}
      />
      <TextAreaField
        id={`notes-${id}`}
        name="internalNotes"
        label="Notes internes"
        hint="Visibles uniquement par l'équipe. 5000 caractères maximum."
        rows={rows}
        maxLength={5000}
        defaultValue={internalNotes}
        error={state.fields?.internalNotes}
      />
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton pending={pending}>Enregistrer</SubmitButton>
      </div>
      <FormMessage status={state.status} message={state.message} />
    </form>
  );
}
