import type { ReactNode } from "react";
import { DiagnosticModal } from "@/components/landing/DiagnosticModal";
import { Footer } from "@/components/landing/Footer";
import { LeadModalProvider } from "@/components/landing/LeadModalProvider";
import { Navbar } from "@/components/landing/Navbar";
import { ScrollProgressBar } from "@/components/ui/MotionReveal";
import type { Locale, PublicPage } from "@/i18n/config";
import { CurrentPageProvider } from "@/i18n/LocaleProvider";
import type { LandingContent } from "@/lib/content";

const skipLabel: Record<Locale, string> = {
  fr: "Aller au contenu principal",
  en: "Skip to main content",
};

type PublicShellProps = {
  locale: Locale;
  page: PublicPage;
  footer: LandingContent["footer"];
  children: ReactNode;
};

/** Cadre commun des pages publiques : micro-grille, navigation, pied de page et modale de diagnostic. */
export function PublicShell({ locale, page, footer, children }: PublicShellProps) {
  return (
    <CurrentPageProvider page={page}>
    <LeadModalProvider>
      <div className="page-dots min-h-screen">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--color-odoo)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          {skipLabel[locale]}
        </a>

        <ScrollProgressBar />
        <Navbar />

        <main id="main-content" tabIndex={-1} className="overflow-x-clip outline-none">
          {children}
        </main>

        <Footer footer={footer} />
      </div>
      <DiagnosticModal />
    </LeadModalProvider>
    </CurrentPageProvider>
  );
}
