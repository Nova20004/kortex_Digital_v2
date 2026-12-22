"use client";

import { useEffect, useState } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import type { LandingContent } from "@/lib/content";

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
        <div className="lg:col-span-6 lg:pr-4">
          <h2 className="isolate font-[family-name:var(--font-hand)] text-6xl font-bold leading-[0.98] text-[var(--color-text)] sm:text-7xl">
            <span className="relative inline-block px-2">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 -z-10 h-6 -rotate-1 rounded-sm bg-[#FDE68A]"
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
        </div>

        {/* Droite : carte unique épurée en rotation + onglets */}
        <div className="lg:col-span-6">
          <article
            key={`${activeItem.title}-${safeIndex}`}
            className="flex min-h-[280px] flex-col rounded-3xl border border-[var(--color-border)] bg-white p-8 shadow-[var(--shadow-card)] transition-all duration-300 sm:p-10"
          >
            <div className="flex items-center justify-between">
              <AppIcon name={extra.icon} className="h-11 w-11" />
              <span className={`h-1.5 w-12 rounded-full ${extra.accent}`} aria-hidden="true" />
            </div>

            <h3 className="mt-6 font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
              {activeItem.title}
            </h3>

            <p className="mt-3 text-base leading-7 text-[var(--color-text-muted)]">
              {activeItem.text}
            </p>

            <p
              className={`mt-auto pt-8 font-[family-name:var(--font-hand)] text-2xl font-semibold ${extra.proofClass}`}
            >
              {extra.proof}
            </p>
          </article>

          <div
            className="mt-5 flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Choisir un principe"
          >
            {items.map((item, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? "border-[var(--color-odoo)] bg-[var(--color-odoo)] text-white"
                      : "border-[var(--color-border)] bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950"
                  }`}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}