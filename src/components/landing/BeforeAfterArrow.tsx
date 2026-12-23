"use client";

import { motion, type Variants } from "framer-motion";
import { useId } from "react";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import { AE_EASE, AE_SNAP, SPRING_POP, VIEWPORT } from "@/lib/motion";

const COPY = {
  fr: { label: "ce que ça change" },
  en: { label: "what changes" },
} satisfies Record<Locale, { label: string }>;

const CURVE = "M36 10 C 26 68, 86 72, 108 106";

const trace: Variants = {
  hidden: { pathLength: 0 },
  show: { pathLength: 1, transition: { duration: 1.1, ease: AE_EASE } },
};

const head: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 0.35, ease: AE_SNAP, delay: 0.95 } },
};

const badge: Variants = {
  hidden: { opacity: 0, scale: 0.6, rotate: -10, y: 10 },
  show: { opacity: 1, scale: 1, rotate: 0, y: 0, transition: { ...SPRING_POP, delay: 1.1 } },
};

const marker: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.7, ease: AE_SNAP, delay: 1.35 } },
};

export function BeforeAfterArrow({
  label,
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const locale = useLocale();
  const t = COPY[locale];
  const maskId = `arrow-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;

  return (
    <motion.div
      aria-hidden="true"
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      className={`pointer-events-none mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-5 sm:py-7 ${className}`}
    >
      <div className="relative flex items-end justify-center gap-3 sm:gap-5">
        <svg viewBox="0 0 180 124" className="h-24 w-36 shrink-0 text-[var(--color-odoo)]/85 sm:h-28 sm:w-44" fill="none">
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="124">
              <motion.path d={CURVE} stroke="white" strokeWidth="8" strokeLinecap="round" variants={trace} />
            </mask>
          </defs>
          <path
            d={CURVE}
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="6 7"
            mask={`url(#${maskId})`}
          />
          <motion.path
            d="M90 101 L 110 110 L 115 88"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            variants={head}
          />
        </svg>

        <motion.span
          variants={badge}
          className="mb-7 inline-block font-[family-name:var(--font-hand)] text-3xl font-bold text-[var(--color-text)] sm:mb-8 sm:text-4xl"
        >
          <span className="relative z-0 inline-block px-2">
            <motion.span
              variants={marker}
              className="absolute inset-x-0 bottom-0.5 -z-10 h-3.5 origin-left -rotate-1 rounded-sm bg-[#FDE68A]"
            />
            {label ?? t.label}
          </span>
        </motion.span>
      </div>
    </motion.div>
  );
}
