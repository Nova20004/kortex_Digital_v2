"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { MotionReveal } from "@/components/ui/MotionReveal";
import type { LandingContent } from "@/lib/content";
import { AE_EASE, AE_SNAP, SPRING_CARD, SPRING_POP, VIEWPORT } from "@/lib/motion";

const decor: {
  icon: AppIconName;
  accent: string;
  proofClass: string;
  proof: string;
}[] = [
  {
    icon: "workflow",
    accent: "bg-[var(--color-odoo)]",
    proofClass: "text-[var(--color-odoo)]",
    proof: "Code et scénarios documentés",
  },
  {
    icon: "website",
    accent: "bg-[var(--color-blue)]",
    proofClass: "text-[#2563EB]",
    proof: "Accès admin remis dès le jour 1",
  },
  {
    icon: "reporting",
    accent: "bg-[var(--color-emerald)]",
    proofClass: "text-[#059669]",
    proof: "Indicateurs suivis chaque mois",
  },
];

export function Principles({
  data,
  intervalMs = 6000,
}: {
  data: LandingContent["principles"];
  intervalMs?: number;
}) {
  const items = data.items;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [paused, items.length, intervalMs]);

  if (items.length === 0) return null;

  const safeIndex = activeIndex % items.length;
  const activeItem = items[safeIndex];
  const extra = decor[safeIndex % decor.length];

  return (
    <section
      id="principes"
      className="px-4 py-20 sm:py-24"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Gauche : titre grand format + texte éditorial */}
        <MotionReveal variant="left" className="lg:col-span-6 lg:pr-4">
          <h2 className="isolate font-[family-name:var(--font-hand)] text-6xl font-bold leading-[0.98] text-[var(--color-text)] sm:text-7xl">
            <span className="relative inline-block px-2">
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.9, ease: AE_SNAP, delay: 0.45 }}
                className="absolute inset-x-0 bottom-1 -z-10 h-6 origin-left -rotate-1 rounded-sm bg-[#FDE68A]"
              />
              {data.title || "Principes"}
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--color-text-muted)] sm:text-xl">
            <strong className="font-semibold text-[var(--color-text)]">
              Cadrez vos fondations.
            </strong>{" "}
            {data.subtitle ??
              "Chaque architecture Odoo, n8n et agent IA suit trois règles simples : ouverture technique, propriété totale de vos données et gains vérifiables."}
          </p>
        </MotionReveal>

        {/* Droite : carte unique épurée en rotation + onglets */}
        <MotionReveal variant="right" delay={120} className="lg:col-span-6">
          <div className="relative min-h-[280px] overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={`${activeItem.title}-${safeIndex}`}
                initial={{ opacity: 0, x: 28, filter: "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -28, filter: "blur(4px)" }}
                transition={{ duration: 0.45, ease: AE_EASE }}
                className="flex min-h-[280px] flex-col p-8 sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <motion.span
                    initial={{ scale: 0.6, rotate: -12 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ ...SPRING_POP, delay: 0.1 }}
                    className="inline-flex"
                  >
                    <AppIcon name={extra.icon} className="h-11 w-11" />
                  </motion.span>
                  <motion.span
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, ease: AE_SNAP, delay: 0.15 }}
                    className={`h-1.5 w-12 origin-right rounded-full ${extra.accent}`}
                    aria-hidden="true"
                  />
                </div>

                <h3 className="mt-6 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
                  {activeItem.title}
                </h3>

                <p className="mt-3 text-base leading-7 text-[var(--color-text-muted)]">{activeItem.text}</p>

                <p className={`mt-auto pt-8 font-[family-name:var(--font-hand)] text-2xl font-semibold ${extra.proofClass}`}>
                  {extra.proof}
                </p>
              </motion.article>
            </AnimatePresence>
            {!paused && items.length > 1 ? (
              <motion.span
                key={`progress-${safeIndex}`}
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: intervalMs / 1000, ease: "linear" }}
                className={`absolute inset-x-0 bottom-0 h-1 origin-left ${extra.accent} opacity-60`}
              />
            ) : null}
          </div>

          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Choisir un principe"
          >
            {items.map((item, idx) => {
              const isActive = idx === safeIndex;
              return (
                <motion.button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  whileTap={{ scale: 0.95 }}
                  transition={SPRING_POP}
                  className={`relative rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isActive
                      ? "border-transparent text-white"
                      : "border-[var(--color-border)] bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="principles-tab"
                      aria-hidden="true"
                      className="absolute inset-0 rounded-full bg-[var(--color-odoo)]"
                      transition={SPRING_CARD}
                    />
                  ) : null}
                  <span className="relative">{item.title}</span>
                </motion.button>
              );
            })}
          </div>
        </MotionReveal>
      </div>
    </section>
  );
}