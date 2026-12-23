"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AdminIcon, type AdminIconName } from "@/components/admin/AdminIcons";
import { AdminLocaleSwitch } from "@/components/admin/AdminLocaleSwitch";
import { roleLabels } from "@/components/admin/labels";
import { Logo } from "@/components/ui/Logo";
import { localePath, type Locale } from "@/i18n/config";
import { AE_EASE, SPRING_CARD } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/server/actions/auth";

type ShellUser = { name: string; email: string; role: "ADMIN" | "EDITOR" | "VIEWER" };

const navItems: { href: string; label: string; icon: AdminIconName }[] = [
  { href: "/admin", label: "Tableau de bord", icon: "dashboard" },
  { href: "/admin/leads", label: "Leads", icon: "leads" },
  { href: "/admin/projects", label: "Projets", icon: "projects" },
  { href: "/admin/testimonials", label: "Retours clients", icon: "quote" },
  { href: "/admin/content", label: "Contenu & ROI", icon: "content" },
  { href: "/admin/settings", label: "Paramètres", icon: "settings" },
];

const roleTones = {
  ADMIN: "bg-[var(--color-odoo)] text-white",
  EDITOR: "bg-blue-100 text-blue-900",
  VIEWER: "bg-slate-100 text-slate-700",
} as const;

function isActive(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <LayoutGroup id="admin-nav">
      <ul className="space-y-1">
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="relative">
              {active ? (
                <motion.span
                  layoutId="admin-nav-indicator"
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl bg-[#f6eef4] ring-1 ring-[#e6d3e1]"
                  transition={SPRING_CARD}
                />
              ) : null}
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm font-semibold transition-colors",
                  active ? "text-[var(--color-odoo)]" : "text-slate-600 hover:text-[var(--color-text)]",
                )}
              >
                <AdminIcon name={item.icon} className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </LayoutGroup>
  );
}

function UserCard({ user }: { user: ShellUser }) {
  return (
    <div className="rounded-2xl border border-[var(--color-border)] bg-white/90 p-3">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 font-[family-name:var(--font-display)] text-sm font-bold text-white"
        >
          {user.name.trim().charAt(0).toUpperCase() || "K"}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--color-text)]">{user.name}</p>
          <p className="truncate text-xs text-[var(--color-text-muted)]">{user.email}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className={cn("rounded-lg px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide", roleTones[user.role])}>
          {roleLabels[user.role]}
        </span>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-700"
          >
            <AdminIcon name="logout" className="h-4 w-4" />
            Déconnexion
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({
  user,
  contentLocale,
  children,
}: {
  user: ShellUser;
  contentLocale: Locale;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  return (
    <div className="page-dots">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-[var(--shadow-card)]"
      >
        Aller au contenu
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-[var(--color-border)] bg-white/85 px-5 py-6 backdrop-blur-md lg:flex">
        <Link href="/admin" aria-label="Tableau de bord Kortex" className="self-start">
          <Logo imgClassName="h-10" priority />
        </Link>
        <p className="mt-2 -rotate-2 self-start font-[family-name:var(--font-hand)] text-xl font-semibold text-[var(--color-blue)]">
          espace de pilotage
        </p>
        <AdminLocaleSwitch locale={contentLocale} className="mt-6" />
        <nav aria-label="Navigation admin" className="mt-6 flex-1">
          <NavLinks pathname={pathname} />
        </nav>
        <Link
          href={localePath(contentLocale, "/")}
          target="_blank"
          rel="noopener"
          className="mb-3 inline-flex items-center gap-2 px-3 text-xs font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-odoo)]"
        >
          <AdminIcon name="external" className="h-4 w-4" />
          Voir le site public
          <span className="sr-only">(nouvel onglet)</span>
        </Link>
        <UserCard user={user} />
      </aside>

      <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-white/90 backdrop-blur-md lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/admin" aria-label="Tableau de bord Kortex">
            <Logo imgClassName="h-8" priority />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="admin-mobile-nav"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-[var(--color-border)] bg-white"
          >
            <span className="sr-only">{mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}</span>
            <AdminIcon name={mobileOpen ? "close" : "menu"} className="h-5 w-5" />
          </button>
        </div>
        <AnimatePresence initial={false}>
          {mobileOpen ? (
            <motion.nav
              id="admin-mobile-nav"
              aria-label="Navigation admin"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: AE_EASE }}
              className="overflow-hidden border-t border-[var(--color-border)] px-4"
            >
              <div className="space-y-4 py-4">
                <AdminLocaleSwitch locale={contentLocale} />
                <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
                <UserCard user={user} />
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>

      <main id="admin-main" tabIndex={-1} className="outline-none lg:pl-72">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  );
}
