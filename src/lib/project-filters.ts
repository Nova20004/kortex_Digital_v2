import type { ProjectCategory } from "@/lib/content";

export type ProjectFilter = "ALL" | ProjectCategory;

/** Le filtre affiché "n8n & Agents IA" (`N8N`) regroupe les catégories `N8N` et `AI`. */
export function matchesFilter(category: ProjectCategory, filter: ProjectFilter): boolean {
  if (filter === "ALL") return true;
  if (filter === "N8N") return category === "N8N" || category === "AI";
  return category === filter;
}

export function filterProjects<T extends { category: ProjectCategory }>(projects: T[], filter: ProjectFilter): T[] {
  if (filter === "ALL") return projects;
  return projects.filter((project) => matchesFilter(project.category, filter));
}
