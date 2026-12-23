import { revalidatePath, updateTag } from "next/cache";

export type LandingTag = "site-content" | "roi-config" | "projects";

/** À appeler depuis une Server Action : la page publique et le sitemap reflètent la modification dès la requête suivante. */
export function refreshLanding(tags: LandingTag[]): void {
  for (const tag of new Set<string>([...tags, "landing"])) updateTag(tag);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");
}
