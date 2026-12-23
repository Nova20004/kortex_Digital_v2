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
import { SPRING_CARD, SPRING_POP } from "@/lib/motion";

const PIXELS_PER_SECOND = 34;

const apps: { label: string; icon: AppIconName; glow: string }[] = [
  { label: "Fabrication", icon: "manufacturing", glow: "rgba(1,126,132,0.22)" },
  { label: "Facturation", icon: "invoice", glow: "rgba(1,126,132,0.22)" },
  { label: "Comptabilité", icon: "accounting", glow: "rgba(1,126,132,0.22)" },
  { label: "n8n / Make", icon: "workflow", glow: "rgba(228,110,120,0.24)" },
  { label: "Agents IA", icon: "agent", glow: "rgba(59,130,246,0.24)" },
  { label: "WhatsApp", icon: "whatsapp", glow: "rgba(16,185,129,0.24)" },
  { label: "Assistance", icon: "helpdesk", glow: "rgba(113,75,103,0.24)" },
  { label: "Site Web", icon: "website", glow: "rgba(15,23,42,0.16)" },
];

const card: Variants = {
  rest: { y: 0, boxShadow: "0 8px 24px rgba(15,23,42,0.04)" },
  hover: (glow: string) => ({ y: -6, boxShadow: `0 18px 36px ${glow}`, transition: SPRING_CARD }),
};

const icon: Variants = {
  rest: { scale: 1, rotate: 0 },
  hover: { scale: 1.12, rotate: -6, transition: SPRING_POP },
};

function AppRow({ hidden = false }: { hidden?: boolean }) {
  return (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-3.5 pr-3.5">
      {apps.map((app) => (
        <motion.div
          key={`${hidden ? "dup-" : ""}${app.label}`}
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
          <span className="whitespace-nowrap text-xs font-semibold text-[var(--color-text)]">{app.label}</span>
        </motion.div>
      ))}
    </div>
  );
}

export function AppMarquee() {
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
    <section aria-label="Écosystème connecté" className="relative mx-auto mt-10 max-w-6xl px-4 sm:px-6">
      <MotionReveal
        variant="rise"
        className="rounded-3xl border border-[var(--color-border)] bg-white/60 px-4 py-8 backdrop-blur-xs sm:px-8 sm:py-10"
      >
        <p className="text-center font-[family-name:var(--font-hand)] text-3xl font-bold text-[var(--color-text)] sm:text-4xl">
          Vos apps Odoo et vos outils,{" "}
          <HighlightMark tone="blue" delay={0.5} className="px-2">
            enfin connectés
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
              <AppRow />
            </div>
          ) : (
            <motion.div ref={trackRef} className="flex w-max will-change-transform" style={{ x }}>
              <AppRow />
              <AppRow hidden />
            </motion.div>
          )}
        </div>

        <p className="mt-6 text-center text-xs font-medium tracking-wide text-[var(--color-text-muted)] sm:text-sm">
          Applications Odoo, plus de 400 connecteurs n8n / Make et vos API métier — sans double saisie.
        </p>
      </MotionReveal>
    </section>
  );
}
