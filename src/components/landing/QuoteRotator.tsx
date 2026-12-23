"use client";

import { motion } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Sticker } from "@/components/landing/Decor";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import { AE_EASE } from "@/lib/motion";
import { initials, rotateIndex, type Testimonial } from "@/lib/testimonials";

const ROTATION_MS = 8000;

const COPY = {
  fr: {
    region: "Retours clients",
    slide: (index: number, total: number) => `Retour ${index} sur ${total}`,
    show: (index: number, author: string) => `Afficher le retour ${index} : ${author}`,
    pause: "Mettre la rotation en pause",
    play: "Reprendre la rotation",
    controls: "Choisir un retour client",
  },
  en: {
    region: "Client feedback",
    slide: (index: number, total: number) => `Feedback ${index} of ${total}`,
    show: (index: number, author: string) => `Show feedback ${index}: ${author}`,
    pause: "Pause rotation",
    play: "Resume rotation",
    controls: "Choose a client feedback",
  },
} satisfies Record<
  Locale,
  {
    region: string;
    slide: (index: number, total: number) => string;
    show: (index: number, author: string) => string;
    pause: string;
    play: string;
    controls: string;
  }
>;

const ACCENTS = ["var(--color-odoo)", "var(--color-blue)", "var(--color-emerald)"];
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Lu après l'hydratation (instantané serveur : false) pour éviter tout écart de rendu. */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

export function QuoteRotator({ testimonials, sticker }: { testimonials: Testimonial[]; sticker: string }) {
  const locale = useLocale();
  const t = COPY[locale];
  const reduceMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [hidden, setHidden] = useState(false);
  const count = testimonials.length;
  const active = Math.min(index, Math.max(count - 1, 0));
  const autoplay = count > 1 && !reduceMotion && !paused && !interacting && !hidden;

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => setIndex((value) => rotateIndex(value, count)), ROTATION_MS);
    return () => window.clearTimeout(timer);
  }, [autoplay, active, count]);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  if (count === 0) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={t.region}
      onMouseEnter={() => setInteracting(true)}
      onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setInteracting(false);
      }}
    >
      <figure className="relative rounded-[32px] border border-[var(--color-border)] bg-white px-6 pb-8 pt-12 text-center shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:px-10">
        <svg
          aria-hidden="true"
          viewBox="0 0 48 36"
          className="absolute left-1/2 top-0 h-10 w-12 -translate-x-1/2 -translate-y-1/2 rounded-xl bg-[var(--color-odoo)] p-2 text-white"
        >
          <path
            d="M4 34V20C4 10 9 4 18 2l2 5c-5 2-7 5-7 9h7v18Zm24 0V20c0-10 5-16 14-18l2 5c-5 2-7 5-7 9h7v18Z"
            fill="currentColor"
          />
        </svg>
        <Sticker tone="yellow" rotate="rotate-6" className="absolute -right-3 -top-3">
          {sticker}
        </Sticker>

        <div className="grid" aria-live={autoplay ? "off" : "polite"}>
          {testimonials.map((item, position) => {
            const current = position === active;
            return (
              <motion.div
                key={item.id}
                role="group"
                aria-roledescription="slide"
                aria-label={t.slide(position + 1, count)}
                aria-hidden={!current}
                inert={!current}
                initial={false}
                animate={{ opacity: current ? 1 : 0, y: current ? 0 : 10 }}
                transition={{ duration: 0.5, ease: AE_EASE }}
                className={`[grid-area:1/1] flex flex-col justify-center ${current ? "" : "pointer-events-none"}`}
              >
                <blockquote className="text-balance font-[family-name:var(--font-hand)] text-3xl font-semibold leading-snug text-[var(--color-text)] sm:text-4xl">
                  {item.quote}
                </blockquote>
                <figcaption className="mt-6 flex items-center justify-center gap-3 text-left text-sm">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] font-bold ring-1 ring-[var(--color-border)]"
                    style={{ color: ACCENTS[position % ACCENTS.length] }}
                  >
                    {initials(item.author)}
                  </span>
                  <span>
                    <span className="block font-semibold text-[var(--color-text)]">{item.author}</span>
                    <span className="block text-[var(--color-text-muted)]">
                      {[item.role, item.company].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </figcaption>
              </motion.div>
            );
          })}
        </div>
      </figure>

      {count > 1 ? (
        <div className="mt-5 flex items-center justify-center gap-2">
          <div role="group" aria-label={t.controls} className="flex items-center">
            {testimonials.map((item, position) => {
              const current = position === active;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(position)}
                  aria-label={t.show(position + 1, item.author)}
                  aria-current={current ? "true" : undefined}
                  className="group flex h-8 items-center px-1.5"
                >
                  <span
                    aria-hidden="true"
                    className={`block h-2.5 rounded-full transition-all duration-300 ${
                      current
                        ? "w-7 bg-[var(--color-odoo)]"
                        : "w-2.5 bg-[var(--color-border)] group-hover:bg-[var(--color-odoo)]/50"
                    }`}
                  />
                </button>
              );
            })}
          </div>
          {!reduceMotion ? (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              aria-label={paused ? t.play : t.pause}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition hover:border-[var(--color-odoo)] hover:text-[var(--color-odoo)]"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor">
                {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zm5 0h3v11H9z" />}
              </svg>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
