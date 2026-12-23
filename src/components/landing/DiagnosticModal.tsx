"use client";

import { AnimatePresence, motion } from "framer-motion";
import { startTransition, useEffect, useId, useOptimistic, useRef, useState } from "react";
import { type LeadIntent, type RoiInput, useLeadModal } from "@/components/landing/LeadModalProvider";
import { localePath, type Locale } from "@/i18n/config";
import { useCurrentPage, useLocale } from "@/i18n/LocaleProvider";
import { AE_EASE, AE_SNAP, SPRING_CARD, SPRING_POP, formatNumber, modalBackdrop, modalPanel } from "@/lib/motion";

type Submission = { status: "idle" | "sent"; email: string };

type TextField = "name" | "email" | "phone" | "company" | "message";
type FieldName = TextField | "consent";
type Draft = Partial<Record<TextField, string>> & { consent?: boolean };
type FormErrors = { fields: Partial<Record<FieldName, string>>; global?: string };
type DeliveryResult = { ok: true } | { ok: false; errors: FormErrors };
type LeadContext = { sourcePath: string; sourceCta?: string; locale: Locale; roi: RoiInput | null };

const idle: Submission = { status: "idle", email: "" };
const noErrors: FormErrors = { fields: {} };

type Headline = { before: string; highlight: string; after: string };

type ModalCopy = {
  fieldMessages: Record<FieldName, string>;
  genericError: string;
  rateLimitError: string;
  fieldsToFix: string;
  closeLabel: string;
  auditHeadline: Headline;
  diagnosticHeadline: Headline;
  introStrong: string;
  introText: string;
  bullets: [string, string, string];
  auditTitle: string;
  diagnosticTitle: string;
  sentTitle: string;
  sentFollowUp: (email: string) => string;
  syncing: string;
  saved: string;
  honeypotLabel: string;
  nameLabel: string;
  emailLabel: string;
  phoneLabel: string;
  companyLabel: string;
  messageLabel: string;
  consentText: string;
  submit: string;
  roiAttached: (collaborators: string, hours: string) => string;
  roiRemove: string;
};

const COPY = {
  fr: {
    fieldMessages: {
      name: "Indiquez votre nom (2 caractères minimum).",
      email: "Indiquez une adresse email valide.",
      phone: "Numéro de téléphone invalide.",
      company: "Indiquez le nom de votre entreprise.",
      message: "Message trop long (2000 caractères maximum).",
      consent: "Votre accord est nécessaire pour traiter la demande.",
    },
    genericError: "Envoi impossible pour le moment. Réessayez dans un instant.",
    rateLimitError: "Trop de demandes envoyées depuis votre connexion. Réessayez dans quelques minutes.",
    fieldsToFix: "Certains champs sont à corriger.",
    closeLabel: "Fermer la fenêtre",
    auditHeadline: { before: "Cadrage ", highlight: "express", after: " en 20 min" },
    diagnosticHeadline: { before: "Encouragez la ", highlight: "collaboration", after: " pour gagner en efficacité" },
    introStrong: "Impliquez vos équipes.",
    introText:
      "Identifiez vos flux Odoo, vos automatisations n8n / Make et vos agents IA pour éliminer les doubles saisies à partir d'un plan clair.",
    bullets: [
      "Audit Odoo ERP, stocks, devis & facturation",
      "Workflows n8n / Make & WhatsApp connectés",
      "Réponse sous 24 h ouvrées, sans engagement",
    ],
    auditTitle: "Réserver un audit (20 min)",
    diagnosticTitle: "Diagnostic gratuit",
    sentTitle: "Merci, votre demande est envoyée.",
    sentFollowUp: (email: string) => `Nous revenons vers vous${email ? ` à ${email}` : ""} sous 24 h ouvrées.`,
    syncing: "Synchronisation en cours…",
    saved: "Demande enregistrée.",
    honeypotLabel: "Site web",
    nameLabel: "Nom",
    emailLabel: "Email",
    phoneLabel: "Téléphone",
    companyLabel: "Entreprise",
    messageLabel: "Message",
    consentText: "J'accepte que Kortex Digital traite ces informations pour répondre à ma demande.",
    submit: "Envoyer la demande",
    roiAttached: (collaborators: string, hours: string) =>
      `Votre estimation du simulateur sera jointe : ${collaborators} collaborateurs, ${hours} h manuelles par semaine.`,
    roiRemove: "Retirer",
  },
  en: {
    fieldMessages: {
      name: "Please enter your name (at least 2 characters).",
      email: "Please enter a valid email address.",
      phone: "Invalid phone number.",
      company: "Please enter your company name.",
      message: "Message too long (2,000 characters maximum).",
      consent: "Your consent is required to process your request.",
    },
    genericError: "Unable to send your request right now. Please try again in a moment.",
    rateLimitError: "Too many requests sent from your connection. Please try again in a few minutes.",
    fieldsToFix: "Some fields need to be corrected.",
    closeLabel: "Close dialog",
    auditHeadline: { before: "", highlight: "Express", after: " scoping call in 20 min" },
    diagnosticHeadline: { before: "Encourage ", highlight: "collaboration", after: " to boost efficiency" },
    introStrong: "Get your teams on board.",
    introText:
      "Map your Odoo flows, n8n / Make automations and AI agents to eliminate duplicate data entry, starting from a clear plan.",
    bullets: [
      "Odoo ERP audit: inventory, quotes & invoicing",
      "Connected n8n / Make & WhatsApp workflows",
      "Reply within 24 business hours, no commitment",
    ],
    auditTitle: "Book an audit (20 min)",
    diagnosticTitle: "Free assessment",
    sentTitle: "Thank you, your request has been sent.",
    sentFollowUp: (email: string) => `We will get back to you${email ? ` at ${email}` : ""} within 24 business hours.`,
    syncing: "Syncing…",
    saved: "Request saved.",
    honeypotLabel: "Website",
    nameLabel: "Name",
    emailLabel: "Email",
    phoneLabel: "Phone",
    companyLabel: "Company",
    messageLabel: "Message",
    consentText: "I agree that Kortex Digital may process this information to respond to my request.",
    submit: "Send request",
    roiAttached: (collaborators: string, hours: string) =>
      `Your simulator estimate will be attached: ${collaborators} employees, ${hours} manual hours per week.`,
    roiRemove: "Remove",
  },
} satisfies Record<Locale, ModalCopy>;

function readDraft(formData: FormData): Draft {
  const text = (key: TextField) => String(formData.get(key) ?? "").trim();
  return {
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    company: text("company"),
    message: text("message"),
    consent: formData.get("consent") === "on",
  };
}

async function deliverLead(
  intent: LeadIntent,
  draft: Draft,
  website: string,
  context: LeadContext,
  t: ModalCopy,
): Promise<DeliveryResult> {
  try {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: draft.name,
        email: draft.email,
        company: draft.company,
        phone: draft.phone || undefined,
        message: draft.message || undefined,
        type: intent,
        consent: draft.consent === true,
        website,
        sourcePath: context.sourcePath,
        sourceCta: context.sourceCta,
        locale: context.locale,
        roi: context.roi ?? undefined,
      }),
    });

    if (response.ok) return { ok: true };
    if (response.status === 429) return { ok: false, errors: { fields: {}, global: t.rateLimitError } };

    if (response.status === 400) {
      const body = (await response.json().catch(() => null)) as { fields?: Record<string, string[]> } | null;
      const fields: FormErrors["fields"] = {};
      for (const key of Object.keys(body?.fields ?? {})) {
        if (key in t.fieldMessages) fields[key as FieldName] = t.fieldMessages[key as FieldName];
      }
      if (Object.keys(fields).length > 0) {
        return { ok: false, errors: { fields, global: t.fieldsToFix } };
      }
    }

    return { ok: false, errors: { fields: {}, global: t.genericError } };
  } catch {
    return { ok: false, errors: { fields: {}, global: t.genericError } };
  }
}

export function DiagnosticModal() {
  const { open, intent, prefillMessage, source, requestId, roi, closeModal } = useLeadModal();
  const locale = useLocale();
  const page = useCurrentPage();
  const [roiRemovedFor, setRoiRemovedFor] = useState<number | null>(null);
  const attachedRoi = roi && roiRemovedFor !== requestId ? roi : null;
  const t = COPY[locale];
  const titleId = useId();
  const errorSummaryId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [submission, setSubmission] = useState<Submission>(idle);
  const [optimistic, setOptimistic] = useOptimistic(submission);
  const [draft, setDraft] = useState<Draft>({});
  const [errors, setErrors] = useState<FormErrors>(noErrors);
  const confirming = optimistic.status === "sent" && submission.status !== "sent";
  const hasErrors = Boolean(errors.global) || Object.keys(errors.fields).length > 0;
  const headline = intent === "AUDIT" ? t.auditHeadline : t.diagnosticHeadline;

  useEffect(() => {
    if (!open) {
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    const focusable = dialog?.querySelector<HTMLElement>("input, button, textarea");
    focusable?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeModal();
      }
    }

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [open, closeModal]);

  function handleClose() {
    closeModal();
  }

  async function submitAction(formData: FormData) {
    const values = readDraft(formData);
    const next: Submission = { status: "sent", email: values.email ?? "" };
    setDraft(values);
    setErrors(noErrors);
    setOptimistic(next);

    const result = await deliverLead(
      intent,
      values,
      String(formData.get("website") ?? ""),
      {
        sourcePath: localePath(locale, page),
        sourceCta: source && /^[a-z0-9:-]{1,40}$/.test(source) ? source : undefined,
        locale,
        roi: attachedRoi,
      },
      t,
    );
    startTransition(() => {
      if (result.ok) {
        setSubmission(next);
      } else {
        setErrors(result.errors);
      }
    });
  }

  function focusFirstError() {
    if (!hasErrors) return;
    const target =
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]') ??
      document.getElementById(errorSummaryId);
    target?.focus();
  }

  function resetModal() {
    setSubmission(idle);
    setDraft({});
    setErrors(noErrors);
  }

  return (
    <AnimatePresence onExitComplete={resetModal}>
    {open ? (
    <motion.div
      key="diagnostic-modal"
      variants={modalBackdrop}
      initial="hidden"
      animate="show"
      exit="exit"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      onClick={handleClose}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        variants={modalPanel}
        onClick={(event) => event.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[var(--color-border)] bg-white shadow-[0_30px_80px_rgba(15,23,42,0.22)] lg:grid-cols-12 lg:overflow-hidden"
      >
        {/* Bouton fermer en icône X */}
        <button
          type="button"
          onClick={handleClose}
          aria-label={t.closeLabel}
          className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        {/* Colonne gauche : visuel éditorial agrandi + flèche descendante */}
        <aside className="paper-grid flex flex-col justify-between border-b border-[var(--color-border)] p-7 sm:p-9 lg:col-span-6 lg:border-b-0 lg:border-r">
          <div>
            <div className="relative mb-2 flex flex-col items-center lg:items-start">
              <div className="flex w-full items-start justify-between pr-4">
                <svg viewBox="0 0 96 96" className="h-24 w-24 shrink-0" fill="none" aria-hidden="true">
                  <path
                    d="M66 16c6 12 2 30-14 46l-11 11-12-12 11-11C56 21 74 17 86 23"
                    fill="#FBBF24"
                    stroke="#0F172A"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M34 62l-13 13m18-6-8 14m-4-20-14 8"
                    stroke="#0F172A"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="63" cy="34" r="6" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
                </svg>

                <svg
                  viewBox="0 0 140 120"
                  className="-mb-10 mt-6 h-28 w-32 shrink-0 text-slate-300"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M10 14c54 4 86 36 92 92"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d="m82 88 20 22 16-24"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            <h3 className="isolate mt-4 font-[family-name:var(--font-hand)] text-[42px] font-bold leading-[1.04] text-[var(--color-text)] sm:text-[48px]">
              {headline.before}
              <span className="relative inline-block px-1">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 -z-10 h-5 -rotate-1 rounded-sm bg-[#FDE68A]"
                />
                {headline.highlight}
              </span>
              {headline.after}
            </h3>

            <p className="mt-5 text-sm leading-relaxed text-[var(--color-text-muted)]">
              <strong className="font-semibold text-[var(--color-text)]">
                {t.introStrong}
              </strong>{" "}
              {t.introText}
            </p>
          </div>

          <ul className="mt-7 space-y-2 rounded-2xl border border-[var(--color-border)] bg-white/90 p-4 text-xs font-medium text-slate-700">
            {t.bullets.map((bullet) => (
              <li key={bullet}>• {bullet}</li>
            ))}
          </ul>
        </aside>

        {/* Colonne droite : formulaire */}
        <div className="p-7 sm:p-9 lg:col-span-6">
          <h2
            id={titleId}
            className="pr-10 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--color-text)]"
          >
            {intent === "AUDIT" ? t.auditTitle : t.diagnosticTitle}
          </h2>

          <AnimatePresence mode="wait" initial={false}>
          {optimistic.status === "sent" ? (
            <motion.div
              key="confirmation"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={SPRING_CARD}
              className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900"
            >
              <p className="font-semibold">{t.sentTitle}</p>
              <p className="mt-1">
                {t.sentFollowUp(optimistic.email)}
              </p>
              <p className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-700">
                <span
                  aria-hidden="true"
                  className={confirming ? "h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" : "h-2 w-2 rounded-full bg-emerald-500"}
                />
                {confirming ? t.syncing : t.saved}
              </p>
            </motion.div>
          ) : (
            <motion.form
              ref={formRef}
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.18, ease: AE_SNAP } }}
              transition={{ duration: 0.4, ease: AE_EASE }}
              onAnimationComplete={focusFirstError}
              className="mt-5 grid gap-3.5"
              action={submitAction}
              aria-describedby={hasErrors ? errorSummaryId : undefined}
            >
              {hasErrors ? (
                <p
                  id={errorSummaryId}
                  role="alert"
                  tabIndex={-1}
                  className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900 outline-none"
                >
                  {errors.global ?? t.fieldsToFix}
                </p>
              ) : null}

              {/* Champ piège : invisible pour les humains, rempli par les robots. */}
              <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
                <label htmlFor="website">{t.honeypotLabel}</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>

              <Field
                id="name"
                label={t.nameLabel}
                required
                minLength={2}
                maxLength={120}
                autoComplete="name"
                defaultValue={draft.name}
                error={errors.fields.name}
              />
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field
                  id="email"
                  label={t.emailLabel}
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  defaultValue={draft.email}
                  error={errors.fields.email}
                />
                <Field
                  id="phone"
                  label={t.phoneLabel}
                  type="tel"
                  maxLength={40}
                  autoComplete="tel"
                  defaultValue={draft.phone}
                  error={errors.fields.phone}
                />
              </div>
              <Field
                id="company"
                label={t.companyLabel}
                required
                maxLength={160}
                autoComplete="organization"
                defaultValue={draft.company}
                error={errors.fields.company}
              />
              <div>
                <label htmlFor="message" className="mb-1 block text-sm font-semibold">
                  {t.messageLabel}
                </label>
                <textarea
                  key={requestId}
                  id="message"
                  name="message"
                  rows={3}
                  maxLength={2000}
                  defaultValue={draft.message ?? prefillMessage}
                  aria-invalid={errors.fields.message ? true : undefined}
                  aria-describedby={errors.fields.message ? "message-error" : undefined}
                  className="w-full rounded-2xl border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-odoo)] aria-[invalid=true]:border-rose-400"
                />
                <FieldError id="message-error" message={errors.fields.message} />
              </div>
              {attachedRoi ? (
                <div className="flex items-start justify-between gap-3 rounded-2xl border border-dashed border-[var(--color-emerald)]/50 bg-emerald-50/60 px-3 py-2 text-xs text-[var(--color-text)]">
                  <p>
                    {t.roiAttached(
                      formatNumber(attachedRoi.collaborators, 0, locale),
                      formatNumber(attachedRoi.hoursPerWeek, 0, locale),
                    )}
                  </p>
                  <button
                    type="button"
                    onClick={() => setRoiRemovedFor(requestId)}
                    className="shrink-0 font-semibold text-[var(--color-odoo)] underline-offset-2 hover:underline"
                  >
                    {t.roiRemove}
                  </button>
                </div>
              ) : null}
              <div>
                <label className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
                  <input
                    type="checkbox"
                    name="consent"
                    required
                    defaultChecked={draft.consent}
                    aria-invalid={errors.fields.consent ? true : undefined}
                    aria-describedby={errors.fields.consent ? "consent-error" : undefined}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[var(--color-odoo)]"
                  />
                  <span>
                    {t.consentText}
                  </span>
                </label>
                <FieldError id="consent-error" message={errors.fields.consent} />
              </div>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_POP}
                className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--color-odoo)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--color-odoo-dark)]"
              >
                {t.submit}
              </motion.button>
            </motion.form>
          )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
    ) : null}
    </AnimatePresence>
  );
}

function Field({
  id,
  label,
  type = "text",
  required = false,
  minLength,
  maxLength,
  autoComplete,
  defaultValue,
  error,
}: {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  autoComplete?: string;
  defaultValue?: string;
  error?: string;
}) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="min-h-11 w-full rounded-2xl border border-[var(--color-border)] px-3 text-sm outline-none focus:border-[var(--color-odoo)] aria-[invalid=true]:border-rose-400"
      />
      <FieldError id={errorId} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1 text-xs font-medium text-rose-700">
      {message}
    </p>
  );
}