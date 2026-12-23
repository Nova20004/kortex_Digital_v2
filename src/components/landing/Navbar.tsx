"use client";

import { AnimatePresence, LayoutGroup, motion, type Variants } from "framer-motion";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";
import { Logo } from "@/components/ui/Logo";
import { AE_EASE, AE_SNAP, SPRING_CARD, SPRING_POP, makeStagger } from "@/lib/motion";

type MenuId = "solutions" | "methode";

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

const solutionColumns: {
  title: string;
  color: string;
  items: { label: string; href: string; icon: AppIconName }[];
}[] = [
  {
    title: "Odoo ERP",
    color: "text-[#017E84]",
    items: [
      { label: "CRM & Ventes", href: "#services", icon: "crm" },
      { label: "Inventaire & Achats", href: "#services", icon: "stock" },
      { label: "Facturation & Comptabilité", href: "#services", icon: "invoice" },
      { label: "Fabrication (MRP)", href: "#services", icon: "manufacturing" },
    ],
  },
  {
    title: "Automatisation",
    color: "text-[#E46E78]",
    items: [
      { label: "Workflows n8n", href: "#pipeline", icon: "workflow" },
      { label: "Scénarios Make", href: "#pipeline", icon: "workflow" },
      { label: "Commandes WhatsApp", href: "#pipeline", icon: "whatsapp" },
      { label: "Site web & API", href: "#pipeline", icon: "website" },
    ],
  },
  {
    title: "Agents IA",
    color: "text-[var(--color-blue)]",
    items: [
      { label: "Qualification des leads", href: "#services", icon: "agent" },
      { label: "Support niveau 1", href: "#services", icon: "helpdesk" },
      { label: "Contrôle des factures", href: "#services", icon: "accounting" },
      { label: "Reporting automatisé", href: "#services", icon: "reporting" },
    ],
  },
  {
    title: "Accompagnement",
    color: "text-[var(--color-odoo)]",
    items: [
      { label: "Audit express (20 min)", href: "#methode", icon: "crm" },
      { label: "Cadrage & architecture", href: "#methode", icon: "website" },
      { label: "Formation des équipes", href: "#methode", icon: "agent" },
      { label: "Support & évolutions", href: "#methode", icon: "helpdesk" },
    ],
  },
];

const methodSteps = [
  { code: "01", label: "Audit", text: "Cartographie des flux et irritants" },
  { code: "02", label: "Cadrage", text: "Priorités et architecture cible" },
  { code: "03", label: "Déploiement", text: "Mise en production itérative" },
  { code: "04", label: "Formation & Support", text: "Adoption et suivi" },
];

export function Navbar() {
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const solutionsId = useId();
  const methodeId = useId();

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
          aria-label="Navigation principale"
          className="flex h-16 items-center justify-between gap-6 rounded-full border border-[var(--color-border)] bg-white/90 px-4 shadow-[var(--shadow-card)] backdrop-blur-md sm:px-6"
        >
          <motion.a
            href="#hero"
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
                    label="Solutions"
                    open={openMenu === "solutions"}
                    controls={solutionsId}
                    onClick={() => toggle("solutions")}
                  />
                </NavSlot>
                <NavSlot id="methode" active={indicator === "methode"} onHover={setHovered}>
                  <MenuButton
                    label="Méthode"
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
                        {methodSteps.map((step) => (
                          <motion.a
                            key={step.code}
                            href="#methode"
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
                  <a href="#cas-clients" className="relative block rounded-lg px-3 py-2 hover:text-[var(--color-odoo)]">
                    Cas clients
                  </a>
                </NavSlot>
                <NavSlot id="simulateur" active={indicator === "simulateur"} onHover={setHovered}>
                  <a href="#simulateur" className="relative block rounded-lg px-3 py-2 hover:text-[var(--color-odoo)]">
                    Simulateur
                  </a>
                </NavSlot>
              </div>
            </LayoutGroup>

            <div className="hidden sm:block lg:ml-3">
              <LeadCtaButton intent="DIAGNOSTIC" variant="nav" className="whitespace-nowrap">
                Diagnostic gratuit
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
              <span className="sr-only">{mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}</span>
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
              {solutionColumns.map((column) => (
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
                          href={item.href}
                          onClick={closeAll}
                          className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-[var(--color-bg-subtle)] hover:text-[var(--color-text)]"
                        >
                          <AppIcon
                            name={item.icon}
                            className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110"
                          />
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
            <div className="border-t border-[var(--color-border)] bg-slate-50/80">
              <div className="flex items-center justify-center gap-10 px-6 py-3 text-sm text-slate-700">
                <a href="#simulateur" onClick={closeAll} className="inline-flex items-center gap-2 hover:text-[var(--color-odoo)]">
                  <AppIcon name="reporting" className="h-4 w-4" />
                  Simulateur ROI
                </a>
                <a href="#cas-clients" onClick={closeAll} className="inline-flex items-center gap-2 hover:text-[var(--color-odoo)]">
                  <AppIcon name="crm" className="h-4 w-4" />
                  Cas clients
                </a>
                <a href="#pipeline" onClick={closeAll} className="inline-flex items-center gap-2 hover:text-[var(--color-odoo)]">
                  <AppIcon name="workflow" className="h-4 w-4" />
                  Exemple de pipeline
                </a>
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
            {solutionColumns.map((column) => (
              <motion.div key={column.title} variants={dropdownItem} className="mb-4">
                <p className={`text-xs font-bold uppercase tracking-wide ${column.color}`}>{column.title}</p>
                <ul className="mt-2 grid grid-cols-2 gap-1">
                  {column.items.map((item) => (
                    <li key={item.label}>
                      <a href={item.href} onClick={closeAll} className="flex items-center gap-2 rounded-lg py-1.5 text-sm">
                        <AppIcon name={item.icon} className="h-4 w-4 shrink-0" />
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
            <motion.div variants={dropdownItem} className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4 text-sm font-medium">
              <a href="#methode" onClick={closeAll}>
                Méthode
              </a>
              <a href="#cas-clients" onClick={closeAll}>
                Cas clients
              </a>
              <a href="#simulateur" onClick={closeAll}>
                Simulateur
              </a>
              <LeadCtaButton intent="DIAGNOSTIC" variant="nav" className="mt-2">
                Diagnostic gratuit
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

function NavSlot({
  id,
  active,
  onHover,
  children,
}: {
  id: string;
  active: boolean;
  onHover: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="relative" onMouseEnter={() => onHover(id)}>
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