/**
 * Domaines autorisés pour les images de couverture externes (https uniquement),
 * lus dans `IMAGE_REMOTE_HOSTS` (liste séparée par des virgules). Partagé par
 * `next.config.ts` (remotePatterns) et la validation des projets côté serveur.
 */
export function allowedImageHosts(raw = process.env.IMAGE_REMOTE_HOSTS): string[] {
  return (raw ?? "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter((host) => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(host));
}

export function isAllowedRemoteImage(url: string, hosts = allowedImageHosts()): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.port === "" && parsed.search === "" && hosts.includes(parsed.hostname);
  } catch {
    return false;
  }
}
