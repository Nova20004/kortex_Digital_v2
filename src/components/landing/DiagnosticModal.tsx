"use client";

import { AnimatePresence, motion } from "framer-motion";
import { startTransition, useEffect, useId, useOptimistic, useRef, useState } from "react";
import { useLeadModal } from "@/components/landing/LeadModalProvider";
import { AE_EASE, AE_SNAP, SPRING_CARD, SPRING_POP, modalBackdrop, modalPanel } from "@/lib/motion";

type Submission = { status: "idle" | "sent"; email: string };

const idle: Submission = { status: "idle", email: "" };

function deliverLead() {
  return new Promise<void>((resolve) => setTimeout(resolve, 700));
}

export function DiagnosticModal() {
  const { open, intent, closeModal } = useLeadModal();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [submission, setSubmission] = useState<Submission>(idle);
  const [optimistic, setOptimistic] = useOptimistic(submission);
  const confirming = optimistic.status === "sent" && submission.status !== "sent";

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
    const next: Submission = { status: "sent", email: String(formData.get("email") ?? "") };
    setOptimistic(next);
    await deliverLead();
    startTransition(() => setSubmission(next));
  }

  return (
    <AnimatePresence onExitComplete={() => setSubmission(idle)}>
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
          aria-label="Fermer la fenêtre"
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
              {intent === "AUDIT" ? (
                <>
                  Cadrage{" "}
                  <span className="relative inline-block px-1">
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-1 -z-10 h-5 -rotate-1 rounded-sm bg-[#FDE68A]"
                    />
                    express
                  </span>{" "}
                  en 20 min
                </>
              ) : (
                <>
                  Encouragez la{" "}
                  <span className="relative inline-block px-1">
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-1 -z-10 h-5 -rotate-1 rounded-sm bg-[#FDE68A]"
                    />
                    collaboration
                  </span>{" "}
                  pour gagner en efficacité
                </>
              )}
            </h3>

            <p className="mt-5 text-sm leading-relaxed text-[var(--color-text-muted)]">
              <strong className="font-semibold text-[var(--color-text)]">
                Impliquez vos équipes.
              </strong>{" "}
              Identifiez vos flux Odoo, vos automatisations n8n / Make et vos
              agents IA pour éliminer les doubles saisies à partir d&apos;un
              plan clair.
            </p>
          </div>

          <ul className="mt-7 space-y-2 rounded-2xl border border-[var(--color-border)] bg-white/90 p-4 text-xs font-medium text-slate-700">
            <li>• Audit Odoo ERP, stocks, devis &amp; facturation</li>
            <li>• Workflows n8n / Make &amp; WhatsApp connectés</li>
            <li>• Réponse sous 24 h ouvrées, sans engagement</li>
          </ul>
        </aside>

        {/* Colonne droite : formulaire */}
        <div className="p-7 sm:p-9 lg:col-span-6">
          <h2
            id={titleId}
            className="pr-10 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--color-text)]"
          >
            {intent === "AUDIT" ? "Réserver un audit (20 min)" : "Diagnostic gratuit"}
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
              <p className="font-semibold">Merci, votre demande est envoyée.</p>
              <p className="mt-1">
                Nous revenons vers vous{optimistic.email ? ` à ${optimistic.email}` : ""} sous 24 h ouvrées
                (version de démonstration).
              </p>
              <p className="mt-3 flex items-center gap-2 text-xs font-medium text-emerald-700">
                <span
                  aria-hidden="true"
                  className={confirming ? "h-2 w-2 rounded-full bg-emerald-400 motion-safe:animate-pulse" : "h-2 w-2 rounded-full bg-emerald-500"}
                />
                {confirming ? "Synchronisation en cours…" : "Demande enregistrée."}
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.18, ease: AE_SNAP } }}
              transition={{ duration: 0.4, ease: AE_EASE }}
              className="mt-5 grid gap-3.5"
              action={submitAction}
            >
              <Field id="name" label="Nom" required />
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field id="email" label="Email" type="email" required />
                <Field id="phone" label="Téléphone" type="tel" />
              </div>
              <Field id="company" label="Entreprise" required />
              <div>
                <label htmlFor="message" className="mb-1 block text-sm font-semibold">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={3}
                  className="w-full rounded-2xl border border-[var(--color-border)] px-3 py-2 text-sm outline-none focus:border-[var(--color-odoo)]"
                />
              </div>
              <label className="flex items-start gap-2 text-xs text-[var(--color-text-muted)]">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[var(--color-odoo)]"
                />
                <span>
                  J&apos;accepte que Kortex Digital traite ces informations pour répondre à ma demande.
                </span>
              </label>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_POP}
                className="mt-1 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--color-odoo)] px-5 text-sm font-semibold text-white transition hover:bg-[var(--color-odoo-dark)]"
              >
                Envoyer la demande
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
}: {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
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
        className="min-h-11 w-full rounded-2xl border border-[var(--color-border)] px-3 text-sm outline-none focus:border-[var(--color-odoo)]"
      />
    </div>
  );
}