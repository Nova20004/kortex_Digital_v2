"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AppIcon, type AppIconName } from "@/components/landing/AppIcons";
import { LeadCtaButton } from "@/components/landing/LeadCtaButton";
import { Logo } from "@/components/ui/Logo";

type MenuId = "solutions" | "methode";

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

  return (
    <header
      ref={headerRef}
      className="sticky top-3 z-40 px-4 sm:px-6"
    >
      <div className="relative mx-auto max-w-6xl">
        <nav
          aria-label="Navigation principale"
          className="flex h-16 items-center justify-between gap-6 rounded-full border border-[var(--color-border)] bg-white/90 px-4 shadow-[var(--shadow-card)] backdrop-blur-md sm:px-6"
        >
          <a href="#hero" className="shrink-0" onClick={closeAll}>
            <Logo />
          </a>

          <div className="flex items-center gap-1 sm:gap-2">
            <div className="hidden items-center gap-1 text-sm font-medium text-slate-700 lg:flex">
              <MenuButton
                label="Solutions"
                open={openMenu === "solutions"}
                controls={solutionsId}
                onClick={() => toggle("solutions")}
              />
              <div className="relative">
                <MenuButton
                  label="Méthode"
                  open={openMenu === "methode"}
                  controls={methodeId}
                  onClick={() => toggle("methode")}
                />
                {openMenu === "methode" ? (
                  <div
                    id={methodeId}
                    className="absolute right-0 top-[calc(100%+14px)] w-80 rounded-2xl border border-[var(--color-border)] bg-white p-2 shadow-[var(--shadow-card)]"
                  >
                    {methodSteps.map((step) => (
                      <a
                        key={step.code}
                        href="#methode"
                        onClick={closeAll}
                        className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-[var(--color-bg-subtle)]"
                      >
                        <span className="font-[family-name:var(--font-hand)] text-2xl font-bold leading-none text-[var(--color-odoo)]">
                          {step.code}
                        </span>
                        <span>
                          <span className="block font-semibold text-[var(--color-text)]">{step.label}</span>
                          <span className="block text-xs text-[var(--color-text-muted)]">{step.text}</span>
                        </span>
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
              <a href="#cas-clients" className="rounded-lg px-3 py-2 hover:text-[var(--color-odoo)]">
                Cas clients
              </a>
              <a href="#simulateur" className="rounded-lg px-3 py-2 hover:text-[var(--color-odoo)]">
                Simulateur
              </a>
            </div>

            <div className="hidden sm:block lg:ml-3">
              <LeadCtaButton intent="DIAGNOSTIC" variant="nav" className="whitespace-nowrap">
                Diagnostic gratuit
              </LeadCtaButton>
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white lg:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((value) => !value)}
            >
              <span className="sr-only">{mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}</span>
              <span aria-hidden="true" className="flex flex-col gap-1.5">
                <span className="block h-0.5 w-4 bg-[var(--color-text)]" />
                <span className="block h-0.5 w-4 bg-[var(--color-text)]" />
                <span className="block h-0.5 w-4 bg-[var(--color-text)]" />
              </span>
            </button>
          </div>
        </nav>

        {openMenu === "solutions" ? (
          <div
            id={solutionsId}
            className="absolute inset-x-0 top-[calc(100%+12px)] hidden overflow-hidden rounded-3xl border border-[var(--color-border)] bg-white shadow-[0_24px_40px_rgba(15,23,42,0.12)] lg:block"
          >
            <div className="grid grid-cols-4 gap-8 px-6 py-8">
              {solutionColumns.map((column) => (
                <div key={column.title}>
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
                </div>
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
          </div>
        ) : null}

        {mobileOpen ? (
          <div
            id="mobile-nav"
            className="mt-2 max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-3xl border border-[var(--color-border)] bg-white px-4 pb-6 pt-4 shadow-[var(--shadow-card)] lg:hidden"
          >
            {solutionColumns.map((column) => (
              <div key={column.title} className="mb-4">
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
              </div>
            ))}
            <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4 text-sm font-medium">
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
            </div>
          </div>
        ) : null}
      </div>
    </header>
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