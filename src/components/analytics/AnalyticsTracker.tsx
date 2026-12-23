"use client";

import { useEffect } from "react";

const CONSENT_STORAGE_KEY = "kortex_cookie_consent_v1";
const CONSENT_UPDATED_EVENT = "kortex:consent-updated";
const SESSION_KEY = "kortex_analytics_session";
const SENT_PREFIX = "kortex_analytics_sent:";
const ENDPOINT = "/api/analytics";
const INTERACT_DEBOUNCE_MS = 800;
const MAX_INTERACTIONS_PER_SESSION = 20;
const SIMULATOR_SELECTOR = "#simulateur";

type EventType = "PAGE_VIEW" | "SIMULATOR_VIEW" | "SIMULATOR_INTERACT";

function hasConsent(): boolean {
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as { analytics?: unknown }).analytics === true : false;
  } catch {
    return false;
  }
}

/** Identifiant aléatoire limité à l'onglet (sessionStorage), créé uniquement après consentement. */
function sessionId(): string {
  let id = window.sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = window.crypto.randomUUID();
    window.sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

function clearSession() {
  try {
    for (const key of Object.keys(window.sessionStorage)) {
      if (key === SESSION_KEY || key.startsWith(SENT_PREFIX)) window.sessionStorage.removeItem(key);
    }
  } catch {
    // Stockage indisponible : rien à nettoyer.
  }
}

function send(type: EventType) {
  try {
    const body = JSON.stringify({ type, path: window.location.pathname, sessionId: sessionId() });
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon?.(ENDPOINT, blob)) return;
    void fetch(ENDPOINT, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(
      () => undefined,
    );
  } catch {
    // La mesure d'audience ne doit jamais perturber la page.
  }
}

/** Un envoi par session pour les vues, plafonné pour les interactions. */
function sendCounted(type: EventType, max: number) {
  const key = `${SENT_PREFIX}${type}`;
  const count = Number(window.sessionStorage.getItem(key) ?? "0");
  if (count >= max) return;
  window.sessionStorage.setItem(key, String(count + 1));
  send(type);
}

/**
 * Mesure d'audience de la landing, active seulement si la catégorie "Mesure d'audience" est acceptée.
 * Observe le simulateur depuis le DOM, sans modifier ses composants.
 */
export function AnalyticsTracker() {
  useEffect(() => {
    let stop: (() => void) | null = null;

    function start() {
      if (stop) return;
      sendCounted("PAGE_VIEW", 1);

      const simulator = document.querySelector(SIMULATOR_SELECTOR);
      if (!simulator) {
        stop = () => undefined;
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            sendCounted("SIMULATOR_VIEW", 1);
            observer.disconnect();
          }
        },
        // Bande centrale plutôt qu'un ratio : sur mobile, la section dépasse la hauteur d'écran.
        { rootMargin: "-30% 0px -30% 0px", threshold: 0 },
      );
      observer.observe(simulator);

      let timer: number | undefined;
      const onInput = (event: Event) => {
        if (!(event.target instanceof HTMLInputElement) || event.target.type !== "range") return;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => sendCounted("SIMULATOR_INTERACT", MAX_INTERACTIONS_PER_SESSION), INTERACT_DEBOUNCE_MS);
      };
      simulator.addEventListener("input", onInput);

      stop = () => {
        observer.disconnect();
        simulator.removeEventListener("input", onInput);
        window.clearTimeout(timer);
      };
    }

    function sync() {
      if (hasConsent()) {
        start();
      } else {
        stop?.();
        stop = null;
        clearSession();
      }
    }

    sync();
    window.addEventListener(CONSENT_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener(CONSENT_UPDATED_EVENT, sync);
      stop?.();
    };
  }, []);

  return null;
}
