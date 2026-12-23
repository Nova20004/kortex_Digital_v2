"use client";

import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { useRef } from "react";
import { EditorWindow, HandArrow, HandNote, Sticker } from "@/components/landing/Decor";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";
import { HighlightMark } from "@/components/ui/MotionReveal";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import type { LandingContent } from "@/lib/content";
import { AE_EASE, SPRING_POP, makeStagger } from "@/lib/motion";

const workflowTones = ["bg-emerald-500", "bg-indigo-500", "bg-amber-500", "bg-[var(--color-odoo)]"];

const COPY = {
  fr: {
    kicker: "Marre des ressaisies ?",
    exclamation: " !",
    points: ["Interlocuteur senior dédié", "Open source, zéro lock-in", "ROI chiffré avant de démarrer"],
    executed: "Exécuté en 1,8 s",
    workflowTitle: "n8n · commande_whatsapp",
    workflowNodes: ["Webhook WhatsApp", "Agent IA : extraction", "Contrôle du stock", "Odoo : créer le devis"],
    nightNote: "tourne même la nuit",
    agentSticker: "Agent IA",
    assistantTitle: "Odoo · Assistant commercial",
    question: "Stock dispo pour la réf. A-212 ?",
    aiLabel: "IA",
    answer: " 142 unités en stock. Devis SO-0142 prêt, livraison jeudi.",
    send: "Envoyer",
    edit: "Modifier",
  },
  en: {
    kicker: "Tired of re-keying data?",
    exclamation: "!",
    points: ["Dedicated senior point of contact", "Open source, zero lock-in", "ROI quantified before kickoff"],
    executed: "Ran in 1.8 s",
    workflowTitle: "n8n · whatsapp_order",
    workflowNodes: ["WhatsApp webhook", "AI agent: extraction", "Stock check", "Odoo: create quotation"],
    nightNote: "runs even at night",
    agentSticker: "AI agent",
    assistantTitle: "Odoo · Sales assistant",
    question: "Stock available for ref. A-212?",
    aiLabel: "AI",
    answer: " 142 units in stock. Quotation SO-0142 ready, delivery Thursday.",
    send: "Send",
    edit: "Edit",
  },
} satisfies Record<
  Locale,
  {
    kicker: string;
    exclamation: string;
    points: string[];
    executed: string;
    workflowTitle: string;
    workflowNodes: string[];
    nightNote: string;
    agentSticker: string;
    assistantTitle: string;
    question: string;
    aiLabel: string;
    answer: string;
    send: string;
    edit: string;
  }
>;

const timeline = makeStagger(0.09, 0.15);

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: AE_EASE } },
};

const title: Variants = {
  hidden: { y: 26, scale: 0.985 },
  show: { y: 0, scale: 1, transition: { duration: 1, ease: AE_EASE } },
};

const sideWindow = (fromX: number, delay: number): Variants => ({
  hidden: { opacity: 0, x: fromX, rotate: fromX > 0 ? 6 : -6 },
  show: { opacity: 1, x: 0, rotate: 0, transition: { duration: 1.1, ease: AE_EASE, delay } },
});

const nodeList = makeStagger(0.12, 1.1);
const nodeItem: Variants = {
  hidden: { opacity: 0, x: -10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: AE_EASE } },
};

const pop: Variants = {
  hidden: { opacity: 0, scale: 0.5, rotate: -12 },
  show: { opacity: 1, scale: 1, rotate: 0, transition: { ...SPRING_POP, delay: 1.5 } },
};

export function Hero({ hero }: { hero: LandingContent["hero"] }) {
  const locale = useLocale();
  const t = COPY[locale];
  const workflowNodes = t.workflowNodes.map((label, index) => ({ label, tone: workflowTones[index] }));
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const leftY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const rightY = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const rightRotate = useTransform(scrollYProgress, [0, 1], [2, -3]);

  return (
    <section ref={sectionRef} id="hero" className="relative px-4 pb-6 pt-14 sm:pt-20">
      <div className="relative mx-auto max-w-7xl">
        <motion.div className="mx-auto max-w-4xl text-center" variants={timeline} initial="hidden" animate="show">
          <motion.p
            variants={item}
            className="mx-auto inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-3 py-1 text-xs font-medium text-[var(--color-text-muted)]"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--color-emerald)] opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-emerald)]" />
            </span>
            {hero.badge}
          </motion.p>
          <motion.p
            variants={item}
            className="mt-6 -rotate-2 font-[family-name:var(--font-hand)] text-2xl font-semibold text-amber-500 sm:text-3xl"
          >
            {t.kicker}
          </motion.p>
          <motion.h1
            variants={title}
            className="mt-2 text-balance font-[family-name:var(--font-hand)] text-5xl font-bold leading-[1.05] text-[var(--color-text)] sm:text-7xl"
          >
            {hero.titleLine1}
            <span className="mt-1 block text-[var(--color-odoo)]">
              <HighlightMark tone="yellow" delay={0.75}>
                {hero.titleLine2}
              </HighlightMark>
            </span>
          </motion.h1>
          <motion.p variants={item} className="mt-6 font-[family-name:var(--font-hand)] text-2xl text-[var(--color-text)] sm:text-3xl">
            {hero.subtitleBefore}
            <span className="hand-underline">{hero.subtitleHighlight}</span>
            {t.exclamation}
          </motion.p>
          <motion.p
            variants={item}
            className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[var(--color-text-muted)] sm:text-lg"
          >
            {hero.body.split("Odoo ERP").map((part, index, parts) =>
              index < parts.length - 1 ? (
                <span key={part}>
                  {part}
                  <strong className="font-semibold text-[var(--color-text)]">Odoo ERP</strong>
                </span>
              ) : (
                <span key={part}>{part}</span>
              ),
            )}
          </motion.p>
          <motion.div variants={item} className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <LeadCtaButton intent="AUDIT">{hero.primaryCta}</LeadCtaButton>
            <motion.a
              href="#cas-clients"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_POP}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white px-5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-odoo)]/40"
            >
              {hero.secondaryCta}
            </motion.a>
          </motion.div>
          <motion.ul
            variants={item}
            className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-[var(--color-text-muted)]"
          >
            {t.points.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <svg viewBox="0 0 16 16" className="h-4 w-4 text-[var(--color-emerald)]" aria-hidden="true">
                  <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {point}
              </li>
            ))}
          </motion.ul>
          <motion.p variants={item} className="mt-6 inline-flex -rotate-2 items-center gap-2 text-[var(--color-odoo)]">
            <HandArrow variant="curve" className="h-7 w-10 -scale-x-100 rotate-12" />
            <HandNote className="text-2xl">
              <HighlightMark tone="violet" delay={1.3}>
                {hero.annotation}
              </HighlightMark>
            </HandNote>
          </motion.p>
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: leftY }}
          className="pointer-events-none absolute left-0 top-[300px] hidden w-60 xl:block"
        >
          <motion.div variants={sideWindow(-60, 0.55)} initial="hidden" animate="show" className="relative -rotate-3">
            <motion.span variants={pop} className="absolute -right-3 -top-3 z-10 inline-flex">
              <Sticker tone="emerald" rotate="rotate-3">
                {t.executed}
              </Sticker>
            </motion.span>
            <EditorWindow title={t.workflowTitle}>
              <motion.ol className="space-y-2" variants={nodeList}>
                {workflowNodes.map((node, index) => (
                  <motion.li
                    key={node.label}
                    variants={nodeItem}
                    className="relative flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-2 py-1.5 text-[11px] font-medium"
                  >
                    <span className={`h-5 w-5 shrink-0 rounded-md ${node.tone}`} />
                    {node.label}
                    {index < workflowNodes.length - 1 ? (
                      <span className="absolute -bottom-2 left-[17px] h-2 w-px bg-slate-300" />
                    ) : null}
                  </motion.li>
                ))}
              </motion.ol>
            </EditorWindow>
            <HandNote className="mt-3 block text-center text-lg text-[var(--color-text-muted)]">{t.nightNote}</HandNote>
          </motion.div>
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ y: rightY, rotate: rightRotate }}
          className="pointer-events-none absolute right-0 top-[280px] hidden w-64 xl:block"
        >
          <motion.div variants={sideWindow(60, 0.75)} initial="hidden" animate="show" className="relative">
            <HandArrow variant="curve" className="absolute -bottom-14 left-4 h-12 w-16 rotate-180 text-[var(--color-odoo)]" />
            <motion.span variants={pop} className="absolute -left-3 -top-3 z-10 inline-flex">
              <Sticker tone="violet" rotate="-rotate-6">
                {t.agentSticker}
              </Sticker>
            </motion.span>
            <EditorWindow title={t.assistantTitle}>
              <motion.div className="space-y-2 text-[11px] leading-4" variants={nodeList}>
                <motion.p variants={nodeItem} className="ml-auto w-fit rounded-lg bg-emerald-50 px-2 py-1 text-emerald-900">
                  {t.question}
                </motion.p>
                <motion.div variants={nodeItem} className="rounded-lg bg-slate-50 px-2 py-1.5 text-slate-700">
                  <span className="font-semibold text-[var(--color-odoo)]">{t.aiLabel}</span>
                  {t.answer}
                </motion.div>
                <motion.div variants={nodeItem} className="flex gap-1.5">
                  <span className="rounded-md bg-[var(--color-odoo)] px-2 py-1 font-semibold text-white">{t.send}</span>
                  <span className="rounded-md border border-[var(--color-border)] px-2 py-1">{t.edit}</span>
                </motion.div>
              </motion.div>
            </EditorWindow>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
