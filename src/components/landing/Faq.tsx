"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useState } from "react";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { useLeadModal } from "@/components/landing/LeadModalProvider";
import { MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import { AE_EASE, AE_SNAP, SPRING_POP } from "@/lib/motion";

const questions = [
  {
    q: "Faut-il déjà utiliser Odoo pour travailler avec vous ?",
    a: "Non. Nous intervenons aussi bien sur une première mise en place d'Odoo que sur une instance existante à fiabiliser ou à connecter.",
  },
  {
    q: "n8n ou Make : comment choisissez-vous ?",
    a: "Selon vos contraintes : hébergement souverain, volume d'exécutions, compétences internes. n8n est souvent privilégié pour l'auto-hébergement et la maîtrise des données.",
  },
  {
    q: "Les agents IA ont-ils accès à toutes nos données ?",
    a: "Non. Chaque agent n'accède qu'aux données nécessaires à sa tâche, avec des droits limités, une journalisation et une validation humaine sur les actions sensibles.",
  },
  {
    q: "Combien de temps avant les premiers gains ?",
    a: "Les gains rapides identifiés pendant l'audit sont généralement livrés en deux à quatre semaines. Un projet complet dure le plus souvent six à huit semaines.",
  },
  {
    q: "Que se passe-t-il si nous voulons internaliser ?",
    a: "Tout est documenté et vous appartient : code, scénarios, accès. Nous organisons la passation avec vos équipes ou votre futur partenaire.",
  },
];

export function Faq() {
  const { openModal } = useLeadModal();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <section id="faq" className="px-4 py-20 sm:py-24">
      <div className="relative mx-auto max-w-3xl">
        <p className="mb-2 text-center font-[family-name:var(--font-hand)] text-xl text-[var(--color-text-muted)]">
          Encore un doute avant de démarrer ?
        </p>

        <SectionHeading title="Questions fréquentes" highlight="fréquentes" tone="blue" />

        {/* Badge flottant discret */}
        <motion.div
          aria-hidden="true"
          animate={{ y: [0, -8, 0], rotate: [2, -1, 2] }}
          transition={{ duration: 4.5, ease: "easeInOut", repeat: Infinity }}
          className="pointer-events-none hidden sm:flex sm:items-center sm:gap-2 sm:rounded-2xl sm:border sm:border-[var(--color-border)] sm:bg-white/95 sm:px-3.5 sm:py-2 sm:text-xs sm:font-medium sm:text-slate-700 sm:shadow-[0_12px_28px_rgba(15,23,42,0.08)] md:absolute md:-right-6 md:top-52 md:z-10"
        >
          <span className="h-2 w-2 rounded-full bg-[var(--color-odoo)]" />
          <span className="font-[family-name:var(--font-hand)] text-base font-semibold text-[var(--color-odoo)]">
            Réponse en 24 h
          </span>
        </motion.div>

        <MotionReveal
          stagger={0.07}
          delay={150}
          className="mt-10 divide-y divide-[var(--color-border)] overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]"
        >
          {questions.map((item, index) => {
            const open = openIndex === index;
            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;
            return (
              <MotionItem key={item.q} variant="fade" className="px-6 py-5">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? null : index)}
                    className="flex w-full items-center justify-between gap-4 text-left font-[family-name:var(--font-display)] font-semibold text-[var(--color-text)] transition-colors hover:text-[var(--color-odoo)]"
                  >
                    {item.q}
                    <motion.span
                      aria-hidden="true"
                      animate={{ rotate: open ? 45 : 0, backgroundColor: open ? "#f6eef4" : "#ffffff" }}
                      transition={SPRING_POP}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-odoo)]"
                    >
                      <svg viewBox="0 0 12 12" className="h-3 w-3">
                        <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                      </svg>
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      key="panel"
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ height: { duration: 0.45, ease: AE_EASE }, opacity: { duration: 0.3, ease: AE_SNAP } }}
                      className="overflow-hidden"
                    >
                      <motion.p
                        initial={{ y: -6 }}
                        animate={{ y: 0 }}
                        exit={{ y: -6 }}
                        transition={{ duration: 0.4, ease: AE_EASE }}
                        className="pt-3 text-sm leading-6 text-[var(--color-text-muted)]"
                      >
                        {item.a}
                      </motion.p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </MotionItem>
            );
          })}
        </MotionReveal>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-[var(--color-text-muted)]">
          <span className="font-[family-name:var(--font-hand)] text-xl text-[var(--color-text)]">
            Un cas particulier ?
          </span>
          <button
            type="button"
            onClick={() => openModal("DIAGNOSTIC")}
            className="rounded-full border border-[var(--color-border)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--color-odoo)] shadow-xs transition hover:border-[var(--color-odoo)]/40 hover:bg-slate-50"
          >
            Poser la question en diagnostic
          </button>
        </div>
      </div>
    </section>
  );
}