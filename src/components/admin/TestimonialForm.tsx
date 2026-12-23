"use client";

import { useActionState } from "react";
import { FormMessage, SelectField, SubmitButton, TextAreaField, TextField, useActionForm } from "@/components/admin/FormControls";
import { projectCategoryLabels, projectStatusLabels } from "@/components/admin/labels";
import { Card, buttonStyles } from "@/components/admin/ui";
import { deleteTestimonialAction, saveTestimonialAction } from "@/server/actions/testimonials";
import type { TestimonialFormValues } from "@/server/admin-data";
import type { ActionState } from "@/server/admin-guard";

export function TestimonialForm({ initial, readOnly = false }: { initial: TestimonialFormValues; readOnly?: boolean }) {
  const { state, pending, onSubmit, formRef } = useActionForm(saveTestimonialAction);
  const [deleteState, deleteAction] = useActionState<ActionState, FormData>(deleteTestimonialAction, { status: "idle" });
  const fields = state.fields ?? {};
  const isNew = !initial.id;
  const hasEnglish = Boolean(initial.en.quote || initial.en.role || initial.en.company);

  return (
    <div className="space-y-6">
      <form ref={formRef} onSubmit={onSubmit}>
        {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
        <fieldset disabled={readOnly} className="grid gap-6 lg:grid-cols-3">
          <legend className="sr-only">Informations du retour client</legend>

          <Card as="div" className="grid gap-4 p-6 lg:col-span-2">
            <TextAreaField
              id="quote"
              label="Citation"
              required
              rows={4}
              maxLength={600}
              hint="Les mots du client, sans guillemets. 10 à 600 caractères."
              defaultValue={initial.quote}
              error={fields.quote}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="author"
                label="Auteur"
                required
                minLength={2}
                maxLength={120}
                placeholder="Claire Martin ou Direction des opérations"
                defaultValue={initial.author}
                error={fields.author}
              />
              <TextField
                id="role"
                label="Fonction"
                maxLength={120}
                placeholder="Responsable logistique"
                defaultValue={initial.role}
                error={fields.role}
              />
            </div>
            <TextField
              id="company"
              label="Entreprise ou secteur"
              required
              maxLength={160}
              placeholder="PME de distribution B2B"
              hint="Nom de l'entreprise, ou une description anonymisée si le client le préfère."
              defaultValue={initial.company}
              error={fields.company}
            />
          </Card>

          <Card as="div" className="p-6 lg:col-span-2">
            <details open={hasEnglish}>
              <summary className="cursor-pointer font-[family-name:var(--font-display)] text-sm font-bold text-[var(--color-text)]">
                Version anglaise (EN)
                <span className="ml-2 text-xs font-normal text-[var(--color-text-muted)]">
                  Facultatif : un champ vide reprend le texte français sur /en.
                </span>
              </summary>
              <div className="mt-4 grid gap-4">
                <TextAreaField
                  id="en-quote"
                  name="en.quote"
                  label="Citation (EN)"
                  rows={4}
                  maxLength={600}
                  defaultValue={initial.en.quote}
                  error={fields["translations.en.quote"]}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    id="en-role"
                    name="en.role"
                    label="Fonction (EN)"
                    maxLength={120}
                    defaultValue={initial.en.role}
                    error={fields["translations.en.role"]}
                  />
                  <TextField
                    id="en-company"
                    name="en.company"
                    label="Entreprise ou secteur (EN)"
                    maxLength={160}
                    defaultValue={initial.en.company}
                    error={fields["translations.en.company"]}
                  />
                </div>
              </div>
            </details>
          </Card>

          <div className="grid content-start gap-6 lg:col-start-3 lg:row-span-2 lg:row-start-1">
            <Card as="div" className="grid gap-4 p-6">
              <SelectField
                id="status"
                label="Statut"
                defaultValue={initial.status}
                error={fields.status}
                hint="Seuls les retours publiés tournent sur l'accueil et apparaissent sur Cas clients."
                options={Object.entries(projectStatusLabels).map(([value, label]) => ({ value, label }))}
              />
              <SelectField
                id="category"
                label="Catégorie"
                defaultValue={initial.category}
                error={fields.category}
                hint="Utilisée par les filtres de la page Cas clients."
                options={Object.entries(projectCategoryLabels).map(([value, label]) => ({ value, label }))}
              />
              <TextField
                id="satisfaction"
                label="Satisfaction (%)"
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                step={1}
                required
                defaultValue={initial.satisfaction}
                hint="Note déclarée par le client, de 0 à 100."
                error={fields.satisfaction}
              />
              <TextField
                id="sortOrder"
                label="Ordre d'affichage"
                type="number"
                inputMode="numeric"
                min={0}
                max={10000}
                step={1}
                required
                defaultValue={initial.sortOrder}
                hint="Les plus petits nombres s'affichent en premier."
                error={fields.sortOrder}
              />
            </Card>

            {!readOnly ? (
              <div className="grid gap-3">
                <SubmitButton pending={pending} className="w-full">
                  {isNew ? "Créer le retour client" : "Enregistrer les modifications"}
                </SubmitButton>
                <FormMessage status={state.status} message={state.message} />
              </div>
            ) : null}
          </div>
        </fieldset>
      </form>

      {!readOnly && initial.id ? (
        <Card as="div" className="flex flex-wrap items-center justify-between gap-3 border-rose-100 p-5">
          <div>
            <p className="text-sm font-semibold text-[var(--color-text)]">Supprimer ce retour client</p>
            <p className="text-xs text-[var(--color-text-muted)]">Action définitive, retirée immédiatement des pages publiques.</p>
          </div>
          <form
            action={deleteAction}
            onSubmit={(event) => {
              if (!window.confirm(`Supprimer définitivement le retour client de « ${initial.author} » ?`)) event.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={initial.id} />
            <input type="hidden" name="redirect" value="list" />
            <button type="submit" className={`${buttonStyles.secondary} border-rose-200 text-rose-700 hover:border-rose-400 hover:text-rose-800`}>
              Supprimer
            </button>
          </form>
          {deleteState.status === "error" ? (
            <p role="alert" className="w-full text-xs font-medium text-rose-700">
              {deleteState.message}
            </p>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
