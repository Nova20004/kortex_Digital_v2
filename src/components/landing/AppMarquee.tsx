"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { useEffect, useRef } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { HighlightMark, MotionReveal } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import { SPRING_CARD, SPRING_POP } from "@/lib/motion";

const PIXELS_PER_SECOND = 34;

const COPY = {
  fr: {
    sectionLabel: "Écosystème connecté",
    titleBefore: "Vos apps Odoo et vos outils,",
    titleHighlight: "enfin connectés",
    footnote: "Applications Odoo, plus de 400 connecteurs n8n / Make et vos API métier — sans double saisie.",
    apps: ["Fabrication", "Facturation", "Comptabilité", "n8n / Make", "Agents IA", "WhatsApp", "Assistance", "Site Web"],
  },
  en: {
    sectionLabel: "Connected ecosystem",
    titleBefore: "Your Odoo apps and your tools,",
    titleHighlight: "finally connected",
    footnote: "Odoo apps, 400+ n8n / Make connectors and your business APIs — with no double entry.",
    apps: ["Manufacturing", "Invoicing", "Accounting", "n8n / Make", "AI agents", "WhatsApp", "Helpdesk", "Website"],
  },
} satisfies Record<
  Locale,
  { sectionLabel: string; titleBefore: string; titleHighlight: string; footnote: string; apps: string[] }
>;

const apps: { icon: AppIconName; glow: string }[] = [
  { icon: "manufacturing", glow: "rgba(1,126,132,0.22)" },
  { icon: "invoice", glow: "rgba(1,126,132,0.22)" },
  { icon: "accounting", glow: "rgba(1,126,132,0.22)" },
  { icon: "workflow", glow: "rgba(228,110,120,0.24)" },
  { icon: "agent", glow: "rgba(59,130,246,0.24)" },
  { icon: "whatsapp", glow: "rgba(16,185,129,0.24)" },
  { icon: "helpdesk", glow: "rgba(113,75,103,0.24)" },
  { icon: "website", glow: "rgba(15,23,42,0.16)" },
];

const card: Variants = {
  rest: { y: 0, boxShadow: "0 8px 24px rgba(15,23,42,0.04)" },
  hover: (glow: string) => ({ y: -6, boxShadow: `0 18px 36px ${glow}`, transition: SPRING_CARD }),
};

const icon: Variants = {
  rest: { scale: 1, rotate: 0 },
  hover: { scale: 1.12, rotate: -6, transition: SPRING_POP },
};

function AppRow({ labels, hidden = false }: { labels: string[]; hidden?: boolean }) {
  return (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-3.5 pr-3.5">
      {apps.map((app, index) => (
        <motion.div
          key={`${hidden ? "dup-" : ""}${labels[index]}`}
          custom={app.glow}
          variants={card}
          initial="rest"
          animate="rest"
          whileHover="hover"
          className="flex min-w-[132px] flex-col items-center gap-2.5 rounded-2xl border border-[var(--color-border)] bg-white/90 px-4 py-3.5 backdrop-blur-sm"
        >
          <motion.span
            variants={icon}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-100 bg-[var(--color-bg-subtle)]"
          >
            <AppIcon name={app.icon} className="h-6 w-6" />
          </motion.span>
          <span className="whitespace-nowrap text-xs font-semibold text-[var(--color-text)]">{labels[index]}</span>
        </motion.div>
      ))}
    </div>
  );
}

export function AppMarquee() {
  const locale = useLocale();
  const t = COPY[locale];
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const loopWidth = useRef(0);
  const x = useMotionValue(0);
  const speed = useSpring(1, { stiffness: 60, damping: 18 });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      loopWidth.current = track.scrollWidth / 2;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (reduce || !loopWidth.current) return;
    let next = x.get() - (PIXELS_PER_SECOND * delta * speed.get()) / 1000;
    if (next <= -loopWidth.current) next += loopWidth.current;
    x.set(next);
  });

  const slowDown = () => speed.set(0);
  const resume = () => speed.set(1);

  return (
    <section aria-label={t.sectionLabel} className="relative mx-auto mt-10 max-w-6xl px-4 sm:px-6">
      <MotionReveal
        variant="rise"
        className="rounded-3xl border border-[var(--color-border)] bg-white/60 px-4 py-8 backdrop-blur-xs sm:px-8 sm:py-10"
      >
        <p className="text-center font-[family-name:var(--font-hand)] text-3xl font-bold text-[var(--color-text)] sm:text-4xl">
          {t.titleBefore}{" "}
          <HighlightMark tone="blue" delay={0.5} className="px-2">
            {t.titleHighlight}
          </HighlightMark>
        </p>

        <div
          className="relative mt-7 overflow-hidden py-3"
          style={{
            WebkitMaskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          }}
          onMouseEnter={slowDown}
          onMouseLeave={resume}
          onFocus={slowDown}
          onBlur={resume}
        >
          {reduce ? (
            <div className="flex flex-wrap justify-center">
              <AppRow labels={t.apps} />
            </div>
          ) : (
            <motion.div ref={trackRef} className="flex w-max will-change-transform" style={{ x }}>
              <AppRow labels={t.apps} />
              <AppRow labels={t.apps} hidden />
            </motion.div>
          )}
        </div>

        <p className="mt-6 text-center text-xs font-medium tracking-wide text-[var(--color-text-muted)] sm:text-sm">
          {t.footnote}
        </p>
      </MotionReveal>
    </section>
  );
}
