/** Cookie écrit par `CookieBanner` : `{"a":0|1,"p":0|1}` encodé en URI. */
export const CONSENT_COOKIE = "kortex_consent";

export function hasAnalyticsConsent(rawCookie: string | undefined): boolean {
  if (!rawCookie) return false;
  try {
    const parsed = JSON.parse(decodeURIComponent(rawCookie)) as { a?: unknown };
    return parsed.a === 1;
  } catch {
    return false;
  }
}
