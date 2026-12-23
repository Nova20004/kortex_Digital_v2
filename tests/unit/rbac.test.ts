import { describe, expect, it } from "vitest";
import { can, hasRole, type Permission, permissionMinRole } from "@/lib/rbac";

const permissions = Object.keys(permissionMinRole) as Permission[];

describe("matrice RBAC (docs/specs.md 6.1)", () => {
  it("ADMIN a toutes les permissions", () => {
    for (const permission of permissions) expect(can("ADMIN", permission)).toBe(true);
  });

  it("EDITOR : contenu, projets, leads et export, sans webhook ni utilisateurs", () => {
    expect(can("EDITOR", "admin.read")).toBe(true);
    expect(can("EDITOR", "content.write")).toBe(true);
    expect(can("EDITOR", "projects.write")).toBe(true);
    expect(can("EDITOR", "testimonials.write")).toBe(true);
    expect(can("EDITOR", "leads.write")).toBe(true);
    expect(can("EDITOR", "leads.export")).toBe(true);
    expect(can("EDITOR", "settings.webhook")).toBe(false);
    expect(can("EDITOR", "users.manage")).toBe(false);
  });

  it("VIEWER : lecture seule", () => {
    expect(can("VIEWER", "admin.read")).toBe(true);
    for (const permission of permissions.filter((item) => item !== "admin.read")) {
      expect(can("VIEWER", permission)).toBe(false);
    }
  });

  it("rôle absent ou inconnu : tout est refusé", () => {
    expect(can(null, "admin.read")).toBe(false);
    expect(can(undefined, "admin.read")).toBe(false);
    expect(hasRole("ROOT" as never, "VIEWER")).toBe(false);
  });

  it("hiérarchie VIEWER < EDITOR < ADMIN", () => {
    expect(hasRole("EDITOR", "VIEWER")).toBe(true);
    expect(hasRole("EDITOR", "ADMIN")).toBe(false);
    expect(hasRole("ADMIN", "EDITOR")).toBe(true);
  });
});
