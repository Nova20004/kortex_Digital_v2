"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const CONSENT_STORAGE_KEY = "kortex_cookie_consent_v1";
const CONSENT_UPDATED_EVENT = "kortex:consent-updated";
const SESSION_KEY = "kortex_analytics_session";
const SENT_PREFIX = "kortex_analytics_sent:";
const ENDPOINT = "/api/analytics";
const INTERACT_DEBOUNCE_MS = 800;
const MAX_INTERACTIONS_PER_SESSION = 20;
const SIMULATOR_SELECTOR = "#simulateur";
const PROJECT_SELECTOR = "[data-project-id]";
const PROJECT_DWELL_MS = 1_000;

type EventType = "PAGE_VIEW" | "SIMULATOR_VIEW" | "SIMULATOR_INTERACT" | "PROJECT_VIEW";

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

function send(type: EventType, projectId?: string) {
  try {
    const body = JSON.stringify({ type, path: window.location.pathname, sessionId: sessionId(), projectId });
    const blob = new Blob([body], { type: "application/json" });
    if (navigator.sendBeacon?.(ENDPOINT, blob)) return;
    void fetch(ENDPOINT, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(
      () => undefined,
    );
  } catch {
    // La mesure d'audience ne doit jamais perturber la page.
  }
}

/** Un envoi par session et par clé (page, projet) pour les vues, plafonné pour les interactions. */
function sendCounted(type: EventType, max: number, scope = window.location.pathname, projectId?: string) {
  const key = `${SENT_PREFIX}${type}:${scope}`;
  const count = Number(window.sessionStorage.getItem(key) ?? "0");
  if (count >= max) return;
  window.sessionStorage.setItem(key, String(count + 1));
  send(type, projectId);
}

/** Vue de projet : carte visible au moins à moitié pendant une seconde, y compris après un filtrage. */
function observeProjects(): () => void {
  const timers = new Map<Element, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).dataset.projectId;
        if (!id) continue;
        if (entry.isIntersecting) {
          if (timers.has(entry.target)) continue;
          timers.set(
            entry.target,
            window.setTimeout(() => {
              timers.delete(entry.target);
              sendCounted("PROJECT_VIEW", 1, `project:${id}`, id);
              observer.unobserve(entry.target);
            }, PROJECT_DWELL_MS),
          );
        } else {
          window.clearTimeout(timers.get(entry.target));
          timers.delete(entry.target);
        }
      }
    },
    { threshold: 0.5 },
  );
  const observeAll = () => document.querySelectorAll(PROJECT_SELECTOR).forEach((card) => observer.observe(card));
  observeAll();
  const mutations = new MutationObserver(observeAll);
  mutations.observe(document.body, { childList: true, subtree: true });
  return () => {
    mutations.disconnect();
    observer.disconnect();
    timers.forEach((timer) => window.clearTimeout(timer));
    timers.clear();
  };
}

/**
 * Mesure d'audience des pages publiques, active seulement si la catégorie "Mesure d'audience" est acceptée.
 * Observe le simulateur et les cartes projets depuis le DOM, sans modifier leurs composants.
 * Le chemin courant ne sert qu'à relancer l'effet : il n'intervient pas dans le rendu.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    let stop: (() => void) | null = null;

    function start() {
      if (stop) return;
      sendCounted("PAGE_VIEW", 1);
      const stopProjects = observeProjects();

      const simulator = document.querySelector(SIMULATOR_SELECTOR);
      if (!simulator) {
        stop = stopProjects;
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
        stopProjects();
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
  }, [pathname]);

  return null;
}
