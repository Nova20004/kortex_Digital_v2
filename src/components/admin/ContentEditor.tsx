"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useState } from "react";
import { FormMessage, SubmitButton, TextAreaField, TextField, useActionForm } from "@/components/admin/FormControls";
import { dateTimeFormat } from "@/components/admin/labels";
import { AE_EASE } from "@/lib/motion";
import type { ContentLocale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { updateSiteContentAction } from "@/server/actions/content";

type Section = { key: string; value: unknown; updatedAt: string | null };

const sectionMeta: Record<string, { title: string; description: string; item?: string }> = {
  hero: { title: "En-tête (hero)", description: "Badge, titre manuscrit, sous-titre surligné et boutons d'action." },
  tiles: { title: "Tuiles modulaires", description: "Les 6 tuiles sous le hero.", item: "Tuile" },
  beforeAfter: { title: "Avant / Après", description: "Comparatif des deux colonnes et leurs chiffres clés." },
  pipeline: { title: "Pipeline", description: "Titre et 3 étapes du pipeline d'automatisation.", item: "Étape" },
  services: { title: "Services", description: "Titre et 4 cartes du bento Services.", item: "Carte" },
  methodology: { title: "Méthode", description: "Titre et 4 étapes de la méthodologie.", item: "Étape" },
  quote: {
    title: "Citation de secours",
    description: "Affichée seulement si aucun retour client n'est publié (voir Retours clients).",
  },
  principles: { title: "Principes", description: "Preuves et principes (3 éléments).", item: "Principe" },
  footer: { title: "Pied de page", description: "Accroche et mention légale." },
  seo: { title: "SEO", description: "Balise title (10 à 70 caractères) et meta description (50 à 170)." },
};

const fieldLabels: Record<string, string> = {
  badge: "Badge",
  titleLine1: "Titre, ligne 1",
  titleLine2: "Titre, ligne 2 (manuscrite)",
  subtitleBefore: "Sous-titre",
  subtitleHighlight: "Sous-titre, partie surlignée",
  body: "Paragraphe",
  primaryCta: "Bouton principal",
  secondaryCta: "Bouton secondaire",
  annotation: "Annotation manuscrite",
  title: "Titre",
  text: "Texte",
  subtitle: "Surtitre (optionnel)",
  beforeLabel: "Libellé Avant",
  beforeValue: "Chiffre Avant",
  beforeText: "Texte Avant",
  afterLabel: "Libellé Après",
  afterValue: "Chiffre Après",
  afterText: "Texte Après",
  steps: "Étapes",
  cards: "Cartes",
  items: "Éléments",
  code: "Numéro",
  author: "Auteur",
  role: "Fonction",
  tagline: "Accroche",
  legal: "Mention légale",
  description: "Meta description",
};

const LONG_FIELDS = new Set(["body", "text", "beforeText", "afterText", "description", "tagline"]);

function FieldsFor({
  value,
  path,
  sectionKey,
  errors,
  itemLabel,
}: {
  value: unknown;
  path: string[];
  sectionKey: string;
  errors: Record<string, string>;
  itemLabel?: string;
}) {
  const name = ["value", ...path].join(".");
  const id = `content-${sectionKey}-${path.join("-") || "root"}`;
  const fieldKey = path.at(-1) ?? "";

  if (typeof value === "string" || value === undefined || value === null) {
    const label = fieldLabels[fieldKey] ?? fieldKey;
    const text = typeof value === "string" ? value : "";
    return LONG_FIELDS.has(fieldKey) || text.length > 90 ? (
      <TextAreaField id={id} name={name} label={label} rows={3} defaultValue={text} error={errors[name]} />
    ) : (
      <TextField id={id} name={name} label={label} defaultValue={text} error={errors[name]} required={fieldKey !== "subtitle"} />
    );
  }

  if (Array.isArray(value)) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {value.map((item, index) => (
          <fieldset key={index} className="grid content-start gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg-subtle)]/50 p-4">
            <legend className="px-1 font-[family-name:var(--font-hand)] text-xl font-bold text-[var(--color-odoo)]">
              {itemLabel ?? "Élément"} {index + 1}
            </legend>
            <FieldsFor value={item} path={[...path, String(index)]} sectionKey={sectionKey} errors={errors} />
          </fieldset>
        ))}
      </div>
    );
  }

  if (typeof value === "object") {
    return (
      <div className="grid gap-4">
        {Object.entries(value as Record<string, unknown>).map(([key, entry]) => (
          <FieldsFor
            key={key}
            value={entry}
            path={[...path, key]}
            sectionKey={sectionKey}
            errors={errors}
            itemLabel={itemLabel}
          />
        ))}
      </div>
    );
  }

  return null;
}

function SectionCard({ section, editable, locale }: { section: Section; editable: boolean; locale: ContentLocale }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const { state, pending, onSubmit, formRef } = useActionForm(updateSiteContentAction);
  const meta = sectionMeta[section.key] ?? { title: section.key, description: "" };

  return (
    <li className="overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--color-bg-subtle)]"
      >
        <span>
          <span className="block font-[family-name:var(--font-display)] font-bold text-[var(--color-text)]">{meta.title}</span>
          <span className="block text-xs text-[var(--color-text-muted)]">
            {meta.description}{" "}
            {section.updatedAt ? `Modifié le ${dateTimeFormat.format(new Date(section.updatedAt))}.` : "Valeurs par défaut."}
          </span>
        </span>
        <svg
          viewBox="0 0 12 12"
          aria-hidden="true"
          className={cn("h-3 w-3 shrink-0 text-slate-500 transition-transform duration-200", open && "rotate-180")}
        >
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: AE_EASE }}
            className="overflow-hidden"
          >
            <form ref={formRef} onSubmit={onSubmit} className="border-t border-[var(--color-border)] px-5 py-5">
              <input type="hidden" name="key" value={section.key} />
              <input type="hidden" name="locale" value={locale} />
              <fieldset disabled={!editable} className="grid gap-4">
                <legend className="sr-only">{meta.title}</legend>
                <FieldsFor value={section.value} path={[]} sectionKey={section.key} errors={state.fields ?? {}} itemLabel={meta.item} />
                {editable ? (
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <SubmitButton pending={pending}>Enregistrer la section</SubmitButton>
                  </div>
                ) : null}
                <FormMessage status={state.status} message={state.message} />
              </fieldset>
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export function ContentEditor({
  sections,
  editable,
  locale,
}: {
  sections: Section[];
  editable: boolean;
  locale: ContentLocale;
}) {
  return (
    <ul className="space-y-3">
      {sections.map((section) => (
        <SectionCard key={section.key} section={section} editable={editable} locale={locale} />
      ))}
    </ul>
  );
}
