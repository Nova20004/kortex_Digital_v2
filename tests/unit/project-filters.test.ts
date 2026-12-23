import { describe, expect, it } from "vitest";
import type { ProjectCategory } from "@/lib/content";
import { filterProjects, matchesFilter } from "@/lib/project-filters";

const projects: { slug: string; category: ProjectCategory }[] = [
  { slug: "negoce", category: "ODOO" },
  { slug: "whatsapp", category: "N8N" },
  { slug: "atelier", category: "ODOO" },
  { slug: "agent-support", category: "AI" },
];

const slugs = (items: { slug: string }[]) => items.map((item) => item.slug);

describe("filtres des cas clients", () => {
  it("Tous : renvoie tous les projets, dans l'ordre reçu", () => {
    expect(slugs(filterProjects(projects, "ALL"))).toEqual(["negoce", "whatsapp", "atelier", "agent-support"]);
  });

  it("Odoo ERP : uniquement la catégorie ODOO", () => {
    expect(slugs(filterProjects(projects, "ODOO"))).toEqual(["negoce", "atelier"]);
  });

  it("n8n & Agents IA : regroupe N8N et AI", () => {
    expect(slugs(filterProjects(projects, "N8N"))).toEqual(["whatsapp", "agent-support"]);
  });

  it("le filtre AI seul ne retient que les agents IA", () => {
    expect(slugs(filterProjects(projects, "AI"))).toEqual(["agent-support"]);
  });

  it("matchesFilter suit la même règle", () => {
    expect(matchesFilter("AI", "N8N")).toBe(true);
    expect(matchesFilter("ODOO", "N8N")).toBe(false);
    expect(matchesFilter("N8N", "ODOO")).toBe(false);
    expect(matchesFilter("ODOO", "ALL")).toBe(true);
  });

  it("une liste vide reste vide", () => {
    expect(filterProjects([], "ODOO")).toEqual([]);
  });
});
