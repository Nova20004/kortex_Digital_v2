"use client";

import { createContext, useContext, type ReactNode } from "react";
import { defaultLocale, type Locale, type PublicPage } from "@/i18n/config";

const LocaleContext = createContext<Locale>(defaultLocale);
const PageContext = createContext<PublicPage>("/");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

/**
 * Page publique courante, fournie par le serveur. `usePathname()` n'est pas utilisé pour le rendu :
 * avec les rewrites du proxy, il provoquerait des écarts d'hydratation sur les pages pré-rendues.
 */
export function CurrentPageProvider({ page, children }: { page: PublicPage; children: ReactNode }) {
  return <PageContext.Provider value={page}>{children}</PageContext.Provider>;
}

export function useCurrentPage(): PublicPage {
  return useContext(PageContext);
}
