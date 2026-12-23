"use client";

import { motion } from "framer-motion";
import { MotionItem, MotionReveal } from "@/components/ui/MotionReveal";
import { Logo } from "@/components/ui/Logo";
import { SPRING_POP } from "@/lib/motion";
import { localePath, type Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/LocaleProvider";
import type { LandingContent } from "@/lib/content";

type FooterCopy = {
  columns: { title: string; links: { label: string; href: string }[] }[];
  promise: string;
  cookies: string;
};

const COPY = {
  fr: {
    columns: [
      {
        title: "Solutions",
        links: [
          { label: "Intégration Odoo ERP", href: "/#services" },
          { label: "Automatisation n8n / Make", href: "/#pipeline" },
          { label: "Agents IA B2B", href: "/#services" },
          { label: "Tarification", href: "/tarification" },
        ],
      },
      {
        title: "Ressources",
        links: [
          { label: "Méthode", href: "/#methode" },
          { label: "Cas clients", href: "/cas-clients" },
          { label: "Simulateur ROI", href: "/#simulateur" },
          { label: "Questions fréquentes", href: "/#faq" },
        ],
      },
      {
        title: "Kortex Digital",
        links: [
          { label: "Principes", href: "/#principes" },
          { label: "Résultats clients", href: "/#preuves" },
          { label: "Diagnostic gratuit", href: "/#hero" },
        ],
      },
    ],
    promise: "Zéro double saisie, promis.",
    cookies: "Gérer les cookies",
  },
  en: {
    columns: [
      {
        title: "Solutions",
        links: [
          { label: "Odoo ERP integration", href: "/#services" },
          { label: "n8n / Make automation", href: "/#pipeline" },
          { label: "B2B AI agents", href: "/#services" },
          { label: "Pricing", href: "/tarification" },
        ],
      },
      {
        title: "Resources",
        links: [
          { label: "Method", href: "/#methode" },
          { label: "Case studies", href: "/cas-clients" },
          { label: "ROI simulator", href: "/#simulateur" },
          { label: "FAQ", href: "/#faq" },
        ],
      },
      {
        title: "Kortex Digital",
        links: [
          { label: "Principles", href: "/#principes" },
          { label: "Client results", href: "/#preuves" },
          { label: "Free assessment", href: "/#hero" },
        ],
      },
    ],
    promise: "Zero double entry, promised.",
    cookies: "Manage cookies",
  },
} satisfies Record<Locale, FooterCopy>;

const socials = [
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com",
    path: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
  },
  {
    name: "GitHub",
    href: "https://github.com",
    path: "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z",
  },
  {
    name: "X",
    href: "https://x.com",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
    path: "M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z",
  },
];

function WatermarkGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <span
      aria-hidden={hidden || undefined}
      className={`footer-watermark shrink-0 pr-12 text-6xl font-black uppercase tracking-[-0.04em] sm:text-8xl md:text-9xl ${
        hidden ? "marquee-copy" : ""
      }`}
    >
      KORTEX DIGITAL
    </span>
  );
}

export function Footer({ footer }: { footer: LandingContent["footer"] }) {
  const locale = useLocale();
  const t = COPY[locale];
  function openCookiePreferences() {
    window.dispatchEvent(new CustomEvent("kortex:consent-open"));
  }

  return (
    <footer className="relative overflow-hidden border-t border-[var(--color-border)] bg-transparent px-4 pb-32 pt-16 sm:pb-40">
      <MotionReveal stagger={0.08} className="relative mx-auto grid max-w-6xl gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <MotionItem variant="fade">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-6 text-[var(--color-text-muted)]">
            {footer.tagline}
          </p>
          <p className="mt-4 font-[family-name:var(--font-hand)] text-2xl font-bold text-[var(--color-odoo)]">
            <span className="relative inline-block px-1">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0.5 -z-10 h-3 -rotate-1 rounded-sm bg-[#FDE68A]"
              />
              {t.promise}
            </span>
          </p>

          <div className="mt-5 flex items-center gap-2.5">
            {socials.map((social) => (
              <motion.a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.name}
                whileHover={{ y: -4, rotate: -6, scale: 1.08 }}
                whileTap={{ scale: 0.9, rotate: 0 }}
                transition={SPRING_POP}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-slate-700 shadow-[0_4px_12px_rgba(15,23,42,0.04)] transition-colors hover:border-[var(--color-odoo)]/40 hover:text-[var(--color-odoo)]"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d={social.path} />
                </svg>
              </motion.a>
            ))}
          </div>
        </MotionItem>

        {t.columns.map((column) => (
          <MotionItem key={column.title} variant="fade">
            <nav aria-label={column.title}>
              <p className="font-[family-name:var(--font-display)] text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--color-text)]">
                {column.title}
              </p>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--color-text-muted)]">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <motion.a
                      href={localePath(locale, link.href)}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRING_POP}
                      className="inline-block transition-colors hover:text-[var(--color-odoo)]"
                    >
                      {link.label}
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>
          </MotionItem>
        ))}
      </MotionReveal>

      <div className="relative mx-auto mt-12 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-muted)]">
        <p>{footer.legal}</p>
        <button
          type="button"
          onClick={openCookiePreferences}
          className="underline decoration-[var(--color-border)] underline-offset-4 transition hover:text-[var(--color-odoo)]"
        >
          {t.cookies}
        </button>
      </div>

      <div aria-hidden="true" className="marquee pointer-events-none absolute inset-x-0 bottom-2">
        <motion.div
          className="flex w-max will-change-transform"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 48, ease: "linear", repeat: Infinity }}
        >
          <WatermarkGroup />
          <WatermarkGroup hidden />
        </motion.div>
      </div>
    </footer>
  );
}