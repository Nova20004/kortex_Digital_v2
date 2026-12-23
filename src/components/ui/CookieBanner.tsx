"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useState } from "react";
import { AE_EASE, SPRING_POP, bannerSlide } from "@/lib/motion";

const STORAGE_KEY = "kortex_cookie_consent_v1";
const COOKIE_NAME = "kortex_consent";
const OPEN_EVENT = "kortex:consent-open";
const UPDATED_EVENT = "kortex:consent-updated";

type ConsentState = {
  essential: true;
  analytics: boolean;
  personalization: boolean;
  updatedAt: string;
};

function writeConsentCookie(value: ConsentState) {
  const encoded = encodeURIComponent(
    JSON.stringify({ a: value.analytics ? 1 : 0, p: value.personalization ? 1 : 0 })
  );
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COOKIE_NAME}=${encoded}; Max-Age=15552000; Path=/; SameSite=Lax${secure}`;
}

function readStoredConsent(): ConsentState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (typeof parsed.analytics !== "boolean" || typeof parsed.personalization !== "boolean") {
      return null;
    }
    return {
      essential: true,
      analytics: parsed.analytics,
      personalization: parsed.personalization,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return null;
  }
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [personalization, setPersonalization] = useState(false);
  const panelId = useId();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const stored = readStoredConsent();
      if (stored) {
        setAnalytics(stored.analytics);
        setPersonalization(stored.personalization);
      }
      setVisible(!stored);
    });

    function onOpenPreferences() {
      const current = readStoredConsent();
      if (current) {
        setAnalytics(current.analytics);
        setPersonalization(current.personalization);
      }
      setCustomizeOpen(true);
      setVisible(true);
    }

    window.addEventListener(OPEN_EVENT, onOpenPreferences);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(OPEN_EVENT, onOpenPreferences);
    };
  }, []);

  useEffect(() => {
    if (!customizeOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setCustomizeOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [customizeOpen]);

  function saveConsent(nextAnalytics: boolean, nextPersonalization: boolean) {
    const payload: ConsentState = {
      essential: true,
      analytics: nextAnalytics,
      personalization: nextPersonalization,
      updatedAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      writeConsentCookie(payload);
      window.dispatchEvent(new CustomEvent(UPDATED_EVENT, { detail: payload }));
    } catch {
      // Ignore storage errors in restricted contexts
    }

    setAnalytics(nextAnalytics);
    setPersonalization(nextPersonalization);
    setCustomizeOpen(false);
    setVisible(false);
  }

  return (
    <AnimatePresence>
    {visible ? (
    <motion.aside
      key="cookie-banner"
      aria-label="Gestion des cookies"
      variants={bannerSlide}
      initial="hidden"
      animate="show"
      exit="exit"
      className="fixed inset-x-0 bottom-4 z-50 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-5xl rounded-3xl border border-[var(--color-border)] bg-white/95 p-5 shadow-[0_20px_45px_rgba(15,23,42,0.14)] backdrop-blur-md sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-[family-name:var(--font-hand)] text-3xl font-bold leading-none text-[var(--color-text)] sm:text-4xl">
                <span className="relative inline-block px-1">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0.5 -z-10 h-3 -rotate-1 rounded-sm bg-[#FDE68A]"
                  />
                  Vie privée &amp; cookies
                </span>
              </h2>
              <button
                type="button"
                aria-label="Fermer sans accepter les cookies optionnels"
                onClick={() => saveConsent(false, false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-[var(--color-text)] lg:hidden"
              >
                ×
              </button>
            </div>
            <p className="mt-2.5 text-sm leading-6 text-[var(--color-text-muted)]">
              Nous utilisons des cookies essentiels pour le fonctionnement du site, ainsi que des
              traceurs optionnels pour mesurer l&apos;audience et affiner nos diagnostics Odoo /
              n8n.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
            <motion.button
              type="button"
              aria-expanded={customizeOpen}
              aria-controls={panelId}
              onClick={() => setCustomizeOpen((prev) => !prev)}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_POP}
              className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-text)]/30 hover:bg-slate-50"
            >
              Personnaliser
            </motion.button>
            <button
              type="button"
              onClick={() => saveConsent(false, false)}
              className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Tout rejeter
            </button>
            <motion.button
              type="button"
              onClick={() => saveConsent(true, true)}
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_POP}
              className="rounded-full bg-[var(--color-odoo)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-[filter] hover:brightness-110"
            >
              Accepter tout
            </motion.button>
            <button
              type="button"
              aria-label="Fermer sans accepter les cookies optionnels"
              onClick={() => saveConsent(false, false)}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-[var(--color-text)] lg:inline-flex"
            >
              ×
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
        {customizeOpen ? (
          <motion.div
            key="cookie-panel"
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: AE_EASE }}
            className="overflow-hidden"
          >
          <div className="mt-5 border-t border-[var(--color-border)] pt-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-[var(--color-border)] bg-slate-50/70 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[var(--color-text)]">Essentiels</span>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                    Actif
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Sécurité, navigation et mémorisation de votre choix.
                </p>
              </div>

              <label className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-white p-3.5 transition hover:border-[var(--color-odoo)]/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--color-text)]">
                    Mesure d&apos;audience
                  </span>
                  <input
                    type="checkbox"
                    checked={analytics}
                    onChange={(e) => setAnalytics(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-odoo)]"
                  />
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Statistiques anonymes de pages et de parcours.
                </p>
              </label>

              <label className="flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--color-border)] bg-white p-3.5 transition hover:border-[var(--color-odoo)]/40">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[var(--color-text)]">
                    Personnalisation
                  </span>
                  <input
                    type="checkbox"
                    checked={personalization}
                    onChange={(e) => setPersonalization(e.target.checked)}
                    className="h-4 w-4 accent-[var(--color-odoo)]"
                  />
                </div>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                  Préférences d&apos;affichage et suggestions de cas clients.
                </p>
              </label>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => saveConsent(analytics, personalization)}
                className="rounded-full bg-[var(--color-text)] px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Enregistrer mes choix
              </button>
            </div>
          </div>
          </motion.div>
        ) : null}
        </AnimatePresence>
      </div>
    </motion.aside>
    ) : null}
    </AnimatePresence>
  );
}