import { revalidatePath, updateTag } from "next/cache";

export type LandingTag = "site-content" | "roi-config" | "projects" | "testimonials";

/**
 * À appeler depuis une Server Action : toutes les pages publiques (FR et EN : accueil, cas clients, tarification)
 * et le sitemap reflètent la modification dès la requête suivante.
 */
export function refreshLanding(tags: LandingTag[]): void {
  for (const tag of new Set<string>([...tags, "landing"])) updateTag(tag);
  revalidatePath("/[lang]", "layout");
  revalidatePath("/sitemap.xml");
}
