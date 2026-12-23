"use client";

import { useActionState, useState } from "react";
import { FormMessage, SelectField, SubmitButton, TextAreaField, TextField, useActionForm } from "@/components/admin/FormControls";
import { projectCategoryLabels, projectStatusLabels } from "@/components/admin/labels";
import { Card, buttonStyles } from "@/components/admin/ui";
import { deleteProjectAction, saveProjectAction } from "@/server/actions/projects";
import type { ProjectFormValues } from "@/server/admin-data";
import type { ActionState } from "@/server/admin-guard";

const METRIC_SLOTS = 4;

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function ProjectForm({ initial, readOnly = false }: { initial: ProjectFormValues; readOnly?: boolean }) {
  const { state, pending, onSubmit, formRef } = useActionForm(saveProjectAction);
  const [deleteState, deleteAction] = useActionState<ActionState, FormData>(deleteProjectAction, { status: "idle" });
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const fields = state.fields ?? {};
  const isNew = !initial.id;

  function onTitleChange(value: string) {
    if (slugTouched) return;
    const input = formRef.current?.elements.namedItem("slug");
    if (input instanceof HTMLInputElement) input.value = slugify(value);
  }

  return (
    <div className="space-y-6">
      <form ref={formRef} onSubmit={onSubmit}>
        {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
        <fieldset disabled={readOnly} className="grid gap-6 lg:grid-cols-3">
          <legend className="sr-only">Informations du projet</legend>

          <Card as="div" className="grid gap-4 p-6 lg:col-span-2">
            <TextField
              id="title"
              label="Titre"
              required
              minLength={2}
              maxLength={160}
              defaultValue={initial.title}
              error={fields.title}
              onChange={onTitleChange}
            />
            <div onInput={() => setSlugTouched(true)}>
              <TextField
                id="slug"
                label="Slug"
                required
                maxLength={120}
                defaultValue={initial.slug}
                hint={isNew ? "Généré depuis le titre : minuscules, chiffres et tirets." : "Minuscules, chiffres et tirets."}
                error={fields.slug}
              />
            </div>
            <TextAreaField
              id="excerpt"
              label="Résumé affiché sur la carte"
              required
              rows={3}
              maxLength={400}
              defaultValue={initial.excerpt}
              error={fields.excerpt}
            />
            <TextAreaField
              id="content"
              label="Description détaillée"
              hint="Usage interne et futures pages projet. 20 000 caractères maximum."
              rows={8}
              maxLength={20000}
              defaultValue={initial.content}
              error={fields.content}
            />

            <fieldset className="rounded-2xl border border-[var(--color-border)] p-4">
              <legend className="px-1 text-sm font-semibold">Métriques clés (4 maximum)</legend>
              <div className="grid gap-3">
                {Array.from({ length: METRIC_SLOTS }, (_, index) => (
                  <div key={index} className="grid gap-3 sm:grid-cols-2">
                    <TextField
                      id={`metric-label-${index}`}
                      name={`metrics.${index}.label`}
                      label={`Libellé ${index + 1}`}
                      maxLength={60}
                      placeholder="Temps de saisie"
                      defaultValue={initial.metrics[index]?.label ?? ""}
                      error={fields[`metrics.${index}.label`]}
                    />
                    <TextField
                      id={`metric-value-${index}`}
                      name={`metrics.${index}.value`}
                      label={`Valeur ${index + 1}`}
                      maxLength={40}
                      placeholder="-9 h / semaine"
                      defaultValue={initial.metrics[index]?.value ?? ""}
                      error={fields[`metrics.${index}.value`]}
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          </Card>

          <Card as="div" className="p-6 lg:col-span-2">
            <details open={Boolean(initial.en?.title || initial.en?.excerpt || initial.en?.metrics.length)}>
              <summary className="cursor-pointer font-[family-name:var(--font-display)] text-sm font-bold text-[var(--color-text)]">
                Version anglaise (EN)
                <span className="ml-2 text-xs font-normal text-[var(--color-text-muted)]">
                  Facultatif : un champ vide reprend le texte français sur /en.
                </span>
              </summary>
              <div className="mt-4 grid gap-4">
                <TextField
                  id="en-title"
                  name="en.title"
                  label="Titre (EN)"
                  maxLength={160}
                  defaultValue={initial.en?.title ?? ""}
                  error={fields["translations.en.title"]}
                />
                <TextAreaField
                  id="en-excerpt"
                  name="en.excerpt"
                  label="Résumé affiché sur la carte (EN)"
                  rows={3}
                  maxLength={400}
                  defaultValue={initial.en?.excerpt ?? ""}
                  error={fields["translations.en.excerpt"]}
                />
                <fieldset className="rounded-2xl border border-[var(--color-border)] p-4">
                  <legend className="px-1 text-sm font-semibold">Métriques clés (EN)</legend>
                  <div className="grid gap-3">
                    {Array.from({ length: METRIC_SLOTS }, (_, index) => (
                      <div key={index} className="grid gap-3 sm:grid-cols-2">
                        <TextField
                          id={`en-metric-label-${index}`}
                          name={`en.metrics.${index}.label`}
                          label={`Libellé ${index + 1} (EN)`}
                          maxLength={60}
                          placeholder="Data entry time"
                          defaultValue={initial.en?.metrics[index]?.label ?? ""}
                          error={fields[`translations.en.metrics.${index}.label`]}
                        />
                        <TextField
                          id={`en-metric-value-${index}`}
                          name={`en.metrics.${index}.value`}
                          label={`Valeur ${index + 1} (EN)`}
                          maxLength={40}
                          placeholder="-9 h / week"
                          defaultValue={initial.en?.metrics[index]?.value ?? ""}
                          error={fields[`translations.en.metrics.${index}.value`]}
                        />
                      </div>
                    ))}
                  </div>
                </fieldset>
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
                options={Object.entries(projectStatusLabels).map(([value, label]) => ({ value, label }))}
              />
              <SelectField
                id="category"
                label="Catégorie"
                defaultValue={initial.category}
                error={fields.category}
                hint="n8n / Make et Agents IA apparaissent sous le filtre « n8n & Agents IA »."
                options={Object.entries(projectCategoryLabels).map(([value, label]) => ({ value, label }))}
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

            <Card as="div" className="grid gap-4 p-6">
              <TextField
                id="coverImage"
                label="Image de couverture"
                maxLength={500}
                placeholder="/images/projects/mon-projet.png"
                defaultValue={initial.coverImage}
                hint="Chemin dans public/ ou URL https d'un domaine autorisé (IMAGE_REMOTE_HOSTS). Les fichiers de /images/projects/ affichent l'aperçu illustré."
                error={fields.coverImage}
              />
            </Card>

            {!readOnly ? (
              <div className="grid gap-3">
                <SubmitButton pending={pending} className="w-full">
                  {isNew ? "Créer le projet" : "Enregistrer les modifications"}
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
            <p className="text-sm font-semibold text-[var(--color-text)]">Supprimer ce projet</p>
            <p className="text-xs text-[var(--color-text-muted)]">Action définitive, retirée immédiatement de la page d&apos;accueil.</p>
          </div>
          <form
            action={deleteAction}
            onSubmit={(event) => {
              if (!window.confirm(`Supprimer définitivement le projet « ${initial.title} » ?`)) event.preventDefault();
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
