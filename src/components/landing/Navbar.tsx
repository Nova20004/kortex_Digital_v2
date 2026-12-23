"use client";

import { AnimatePresence, LayoutGroup, motion, type Variants } from "framer-motion";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";
import { LocaleSwitch } from "@/components/landing/LocaleSwitch";
import { Logo } from "@/components/ui/Logo";
import { localePath, type Locale } from "@/i18n/config";
import { useCurrentPage, useLocale } from "@/i18n/LocaleProvider";
import { AE_EASE, AE_SNAP, SPRING_CARD, SPRING_POP, makeStagger } from "@/lib/motion";

type MenuId = "solutions" | "methode" | "partenaires";

const dropdown: Variants = {
  hidden: { opacity: 0, y: -10, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.35, ease: AE_EASE, staggerChildren: 0.04, delayChildren: 0.05 },
  },
  exit: { opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.18, ease: AE_SNAP } },
};

const dropdownItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: AE_EASE } },
};

type SolutionColumn = {
  title: string;
  color: string;
  items: { label: string; href: string }[];
};

type NavCopy = {
  ariaNav: string;
  solutions: string;
  method: string;
  cases: string;
  pricing: string;
  partners: string;
  partnersTitle: string;
  partnersPitch: string;
  becomePartner: string;
  partnerMessage: string;
  cta: string;
  openMenu: string;
  closeMenu: string;
  pipelineExample: string;
  columns: SolutionColumn[];
  methodSteps: { code: string; label: string; text: string }[];
};

const COPY = {
  fr: {
    ariaNav: "Navigation principale",
    solutions: "Solutions",
    method: "Méthode",
    cases: "Cas clients",
    pricing: "Tarification",
    partners: "Partenaires",
    partnersTitle: "Construisons ensemble",
    partnersPitch: "Agences, freelances et éditeurs : associez-vous à Kortex sur vos projets Odoo, n8n et IA.",
    becomePartner: "Devenir partenaire",
    partnerMessage:
      "Bonjour, je souhaite devenir partenaire de Kortex Digital. Notre structure (agence, freelance, éditeur) : … Nos domaines : …",
    cta: "Diagnostic gratuit",
    openMenu: "Ouvrir le menu",
    closeMenu: "Fermer le menu",
    pipelineExample: "Exemple de pipeline",
    columns: [
      {
        title: "ERP Odoo sur-mesure",
        color: "text-[#017E84]",
        items: [
          { label: "Vendre plus vite : CRM et devis", href: "/#services" },
          { label: "Stocks justes en temps réel", href: "/#services" },
          { label: "Facturer sans ressaisie", href: "/#services" },
          { label: "Production pilotée (MRP)", href: "/#services" },
        ],
      },
      {
        title: "Flux automatisés",
        color: "text-[#E46E78]",
        items: [
          { label: "Workflows n8n clés en main", href: "/#pipeline" },
          { label: "Scénarios Make sur-mesure", href: "/#pipeline" },
          { label: "Commandes WhatsApp sans saisie", href: "/#pipeline" },
          { label: "Site web relié à Odoo", href: "/#pipeline" },
        ],
      },
      {
        title: "Agents IA B2B",
        color: "text-[var(--color-blue)]",
        items: [
          { label: "Leads qualifiés automatiquement", href: "/#services" },
          { label: "Support niveau 1 en continu", href: "/#services" },
          { label: "Factures contrôlées avant envoi", href: "/#services" },
          { label: "Reporting livré chaque semaine", href: "/#services" },
        ],
      },
      {
        title: "Accompagnement",
        color: "text-[var(--color-odoo)]",
        items: [
          { label: "Audit express en 20 min", href: "/#methode" },
          { label: "Architecture cible chiffrée", href: "/#methode" },
          { label: "Équipes formées et autonomes", href: "/#methode" },
          { label: "Support et évolutions suivis", href: "/#methode" },
        ],
      },
    ],
    methodSteps: [
      { code: "01", label: "Audit", text: "Cartographie des flux et irritants" },
      { code: "02", label: "Cadrage", text: "Priorités et architecture cible" },
      { code: "03", label: "Déploiement", text: "Mise en production itérative" },
      { code: "04", label: "Formation & Support", text: "Adoption et suivi" },
    ],
  },
  en: {
    ariaNav: "Main navigation",
    solutions: "Solutions",
    method: "Method",
    cases: "Case studies",
    pricing: "Pricing",
    partners: "Partners",
    partnersTitle: "Let's build together",
    partnersPitch: "Agencies, freelancers and software vendors: team up with Kortex on your Odoo, n8n and AI projects.",
    becomePartner: "Become a partner",
    partnerMessage:
      "Hello, I would like to become a Kortex Digital partner. Our organisation (agency, freelancer, vendor): … Our areas: …",
    cta: "Free assessment",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    pipelineExample: "Pipeline example",
    columns: [
      {
        title: "Tailored Odoo ERP",
        color: "text-[#017E84]",
        items: [
          { label: "Sell faster: CRM and quotes", href: "/#services" },
          { label: "Accurate stock in real time", href: "/#services" },
          { label: "Invoice without re-keying", href: "/#services" },
          { label: "Controlled production (MRP)", href: "/#services" },
        ],
      },
      {
        title: "Automated flows",
        color: "text-[#E46E78]",
        items: [
          { label: "Turnkey n8n workflows", href: "/#pipeline" },
          { label: "Tailored Make scenarios", href: "/#pipeline" },
          { label: "WhatsApp orders, zero typing", href: "/#pipeline" },
          { label: "Website connected to Odoo", href: "/#pipeline" },
        ],
      },
      {
        title: "B2B AI agents",
        color: "text-[var(--color-blue)]",
        items: [
          { label: "Leads qualified automatically", href: "/#services" },
          { label: "Always-on level 1 support", href: "/#services" },
          { label: "Invoices checked before sending", href: "/#services" },
          { label: "Reporting delivered weekly", href: "/#services" },
        ],
      },
      {
        title: "Guidance",
        color: "text-[var(--color-odoo)]",
        items: [
          { label: "Express audit in 20 min", href: "/#methode" },
          { label: "Costed target architecture", href: "/#methode" },
          { label: "Trained, autonomous teams", href: "/#methode" },
          { label: "Ongoing support and evolutions", href: "/#methode" },
        ],
      },
    ],
    methodSteps: [
      { code: "01", label: "Audit", text: "Flow mapping and pain points" },
      { code: "02", label: "Scoping", text: "Priorities and target architecture" },
      { code: "03", label: "Deployment", text: "Iterative go-live" },
      { code: "04", label: "Training & Support", text: "Adoption and follow-up" },
    ],
  },
} satisfies Record<Locale, NavCopy>;

export function Navbar() {
  const locale = useLocale();
  const page = useCurrentPage();
  const t = COPY[locale];
  const href = (path: string) => localePath(locale, path);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const solutionsId = useId();
  const methodeId = useId();
  const partnersId = useId();

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    function onPointer(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    }
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, []);

  const toggle = (menu: MenuId) => setOpenMenu((value) => (value === menu ? null : menu));
  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const indicator = hovered ?? openMenu;

  return (
    <motion.header
      ref={headerRef}
      className="sticky top-3 z-40 px-4 sm:px-6"
      initial={{ y: -28, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: AE_EASE }}
    >
      <div className="relative mx-auto max-w-6xl">
        <nav
          aria-label={t.ariaNav}
          className="flex h-16 items-center justify-between gap-6 rounded-full border border-[var(--color-border)] bg-white/90 px-4 shadow-[var(--shadow-card)] backdrop-blur-md sm:px-6"
        >
          <motion.a
            href={href("/#hero")}
            className="shrink-0"
            onClick={closeAll}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_POP}
          >
            <Logo />
          </motion.a>

          <div className="flex items-center gap-1 sm:gap-2">
            <LayoutGroup id="navbar">
              <div
                className="hidden items-center gap-1 text-sm font-medium text-slate-700 lg:flex"
                onMouseLeave={() => setHovered(null)}
              >
                <NavSlot id="solutions" active={indicator === "solutions"} onHover={setHovered}>
                  <MenuButton
                    label={t.solutions}
                    open={openMenu === "solutions"}
                    controls={solutionsId}
                    onClick={() => toggle("solutions")}
                  />
                </NavSlot>
                <NavSlot id="methode" active={indicator === "methode"} onHover={setHovered}>
                  <MenuButton
                    label={t.method}
                    open={openMenu === "methode"}
                    controls={methodeId}
                    onClick={() => toggle("methode")}
                  />
                  <AnimatePresence>
                    {openMenu === "methode" ? (
                      <motion.div
                        key="methode"
                        id={methodeId}
                        variants={dropdown}
                        initial="hidden"
                        animate="show"
                        exit="exit"
                        className="absolute right-0 top-[calc(100%+14px)] w-80 origin-top-right rounded-2xl border border-[var(--color-border)] bg-white p-2 shadow-[var(--shadow-card)]"
                      >
                        {t.methodSteps.map((step) => (
                          <motion.a
                            key={step.code}
                            href={href("/#methode")}
                            onClick={closeAll}
                            variants={dropdownItem}
                            className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-[var(--color-bg-subtle)]"
                          >
                            <span className="font-[family-name:var(--font-hand)] text-2xl font-bold leading-none text-[var(--color-odoo)]">
                              {step.code}
                            </span>
                            <span>
                              <span className="block font-semibold text-[var(--color-text)]">{step.label}</span>
                              <span className="block text-xs text-[var(--color-text-muted)]">{step.text}</span>
                            </span>
                          </motion.a>
                        ))}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </NavSlot>
                <NavSlot id="cas-clients" active={indicator === "cas-clients"} onHover={setHovered}>
                  <a
                    href={href("/cas-clients")}
                    aria-current={page === "/cas-clients" ? "page" : undefined}
                    className={`relative block whitespace-nowrap rounded-lg px-3 py-2 hover:text-[var(--color-odoo)] ${page === "/cas-clients" ? "text-[var(--color-odoo)]" : ""}`}
                  >
                    {t.cases}
                  </a>
                </NavSlot>
                <NavSlot id="tarification" active={indicator === "tarification"} onHover={setHovered}>
                  <a
                    href={href("/tarification")}
                    aria-current={page === "/tarification" ? "page" : undefined}
                    className={`relative block whitespace-nowrap rounded-lg px-3 py-2 hover:text-[var(--color-odoo)] ${page === "/tarification" ? "text-[var(--color-odoo)]" : ""}`}
                  >
                    {t.pricing}
                  </a>
                </NavSlot>
                <NavSlot id="partenaires" active={indicator === "partenaires"} onHover={setHovered} className="hidden xl:block">
                  <MenuButton
                    label={t.partners}
                    open={openMenu === "partenaires"}
                    controls={partnersId}
                    onClick={() => toggle("partenaires")}
                  />
                  <AnimatePresence>
                    {openMenu === "partenaires" ? (
                      <motion.div
                        key="partenaires"
                        id={partnersId}
                        variants={dropdown}
                        initial="hidden"
                        animate="show"
                        exit="exit"
                        className="paper-grid absolute right-0 top-[calc(100%+14px)] w-80 origin-top-right rounded-2xl border border-[var(--color-border)] bg-white p-5 shadow-[var(--shadow-card)]"
                      >
                        <motion.p
                          variants={dropdownItem}
                          className="-rotate-1 font-[family-name:var(--font-hand)] text-2xl font-bold leading-none text-[var(--color-odoo)]"
                        >
                          {t.partnersTitle}
                        </motion.p>
                        <motion.p variants={dropdownItem} className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
                          {t.partnersPitch}
                        </motion.p>
                        <motion.div variants={dropdownItem} className="mt-4">
                          <PartnerCta copy={t} onClick={closeAll} className="w-full" />
                        </motion.div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </NavSlot>
              </div>
            </LayoutGroup>

            <LocaleSwitch className="hidden sm:inline-flex lg:ml-2" />
            <div className="hidden sm:block">
              <LeadCtaButton intent="DIAGNOSTIC" variant="nav" className="whitespace-nowrap">
                {t.cta}
              </LeadCtaButton>
            </div>
            <motion.button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((value) => !value)}
              whileTap={{ scale: 0.92 }}
              transition={SPRING_POP}
            >
              <span className="sr-only">{mobileOpen ? t.closeMenu : t.openMenu}</span>
              <span aria-hidden="true" className="relative flex h-3.5 w-4 flex-col justify-between">
                <motion.span
                  className="block h-0.5 w-4 origin-center bg-[var(--color-text)]"
                  animate={mobileOpen ? { y: 6, rotate: 45 } : { y: 0, rotate: 0 }}
                  transition={SPRING_POP}
                />
                <motion.span
                  className="block h-0.5 w-4 bg-[var(--color-text)]"
                  animate={mobileOpen ? { opacity: 0, scaleX: 0.2 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.2 }}
                />
                <motion.span
                  className="block h-0.5 w-4 origin-center bg-[var(--color-text)]"
                  animate={mobileOpen ? { y: -6, rotate: -45 } : { y: 0, rotate: 0 }}
                  transition={SPRING_POP}
                />
              </span>
            </motion.button>
          </div>
        </nav>

        <AnimatePresence>
        {openMenu === "solutions" ? (
          <motion.div
            key="solutions"
            id={solutionsId}
            variants={dropdown}
            initial="hidden"
            animate="show"
            exit="exit"
            className="absolute inset-x-0 top-[calc(100%+12px)] hidden origin-top overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[0_24px_40px_rgba(15,23,42,0.12)] lg:block"
          >
            <div className="grid grid-cols-4 gap-8 px-6 py-8">
              {t.columns.map((column) => (
                <motion.div key={column.title} variants={dropdownItem}>
                  <p
                    className={`border-b border-[var(--color-border)] pb-2 font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-wide ${column.color}`}
                  >
                    {column.title}
                  </p>
                  <ul className="mt-3 space-y-1">
                    {column.items.map((item) => (
                      <li key={item.label}>
                        <a
                          href={href(item.href)}
                          onClick={closeAll}
                          className="block rounded-lg px-2 py-1.5 text-sm font-medium text-slate-700 hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)]"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
            <div className="border-t border-[var(--color-border)] bg-slate-50/80">
              <div className="flex items-center justify-center gap-10 px-6 py-3 text-sm font-medium text-slate-700">
                <a href={href("/cas-clients")} onClick={closeAll} className="hover:text-[var(--color-odoo)]">
                  {t.cases}
                </a>
                <a href={href("/tarification")} onClick={closeAll} className="hover:text-[var(--color-odoo)]">
                  {t.pricing}
                </a>
                <a href={href("/#pipeline")} onClick={closeAll} className="hover:text-[var(--color-odoo)]">
                  {t.pipelineExample}
                </a>
                <span className="inline-flex items-center gap-3">
                  <span className="text-[var(--color-text-muted)]">{t.partners}</span>
                  <PartnerCta copy={t} onClick={closeAll} />
                </span>
              </div>
            </div>
          </motion.div>
        ) : null}
        </AnimatePresence>

        <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            key="mobile-nav"
            id="mobile-nav"
            initial={{ height: 0, opacity: 0, y: -8 }}
            animate={{ height: "auto", opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: AE_EASE }}
            className="mt-2 overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-card)] lg:hidden"
          >
          <motion.div
            variants={makeStagger(0.05, 0.08)}
            initial="hidden"
            animate="show"
            className="max-h-[calc(100vh-5.5rem)] overflow-y-auto px-4 pb-6 pt-4"
          >
            {t.columns.map((column) => (
              <motion.div key={column.title} variants={dropdownItem} className="mb-4">
                <p className={`text-xs font-bold uppercase tracking-wide ${column.color}`}>{column.title}</p>
                <ul className="mt-2 grid grid-cols-2 gap-1">
                  {column.items.map((item) => (
                    <li key={item.label}>
                      <a href={href(item.href)} onClick={closeAll} className="block rounded-lg py-1.5 text-sm">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
            <motion.div variants={dropdownItem} className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4 text-sm font-medium">
              <a href={href("/#methode")} onClick={closeAll}>
                {t.method}
              </a>
              <a href={href("/cas-clients")} onClick={closeAll} aria-current={page === "/cas-clients" ? "page" : undefined}>
                {t.cases}
              </a>
              <a href={href("/tarification")} onClick={closeAll} aria-current={page === "/tarification" ? "page" : undefined}>
                {t.pricing}
              </a>
              <div className="mt-1 rounded-2xl border border-dashed border-[var(--color-border)] p-3">
                <p className="font-[family-name:var(--font-hand)] text-xl font-bold leading-none text-[var(--color-odoo)]">{t.partners}</p>
                <p className="mt-1 text-xs font-normal leading-5 text-[var(--color-text-muted)]">{t.partnersPitch}</p>
                <PartnerCta copy={t} onClick={closeAll} className="mt-3" />
              </div>
              <LocaleSwitch className="mt-1 self-start sm:hidden" onNavigate={closeAll} />
              <LeadCtaButton intent="DIAGNOSTIC" variant="nav" className="mt-2">
                {t.cta}
              </LeadCtaButton>
            </motion.div>
          </motion.div>
          </motion.div>
        ) : null}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}

function PartnerCta({ copy, onClick, className }: { copy: NavCopy; onClick: () => void; className?: string }) {
  return (
    <LeadCtaButton
      intent="DIAGNOSTIC"
      variant="nav"
      message={copy.partnerMessage}
      source="nav:partenaire"
      onClick={onClick}
      className={`whitespace-nowrap ${className ?? ""}`}
    >
      {copy.becomePartner}
    </LeadCtaButton>
  );
}

function NavSlot({
  id,
  active,
  onHover,
  className,
  children,
}: {
  id: string;
  active: boolean;
  onHover: (id: string) => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`relative ${className ?? ""}`} onMouseEnter={() => onHover(id)}>
      {active ? (
        <motion.span
          layoutId="nav-indicator"
          aria-hidden="true"
          className="absolute inset-0 -z-10 rounded-lg bg-[#f6eef4]"
          transition={SPRING_CARD}
        />
      ) : null}
      {children}
    </div>
  );
}

function MenuButton({
  label,
  open,
  controls,
  onClick,
}: {
  label: string;
  open: boolean;
  controls: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 hover:text-[var(--color-odoo)] ${
        open ? "text-[var(--color-odoo)]" : ""
      }`}
    >
      {label}
      <svg
        viewBox="0 0 12 12"
        className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        aria-hidden="true"
      >
        <path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </button>
  );
}