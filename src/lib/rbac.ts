import type { Role } from "@/generated/prisma/enums";

const ROLE_RANK: Record<Role, number> = {
  VIEWER: 0,
  EDITOR: 1,
  ADMIN: 2,
};

/** Matrice de `docs/specs.md` section 6.1 : rôle minimal requis par permission. */
export const permissionMinRole = {
  "admin.read": "VIEWER",
  "content.write": "EDITOR",
  "projects.write": "EDITOR",
  "testimonials.write": "EDITOR",
  "leads.write": "EDITOR",
  "leads.export": "EDITOR",
  "settings.webhook": "ADMIN",
  "users.manage": "ADMIN",
} as const satisfies Record<string, Role>;

export type Permission = keyof typeof permissionMinRole;

export function hasRole(role: Role | null | undefined, minRole: Role): boolean {
  if (!role || !(role in ROLE_RANK)) return false;
  return ROLE_RANK[role] >= ROLE_RANK[minRole];
}

export function can(role: Role | null | undefined, permission: Permission): boolean {
  return hasRole(role, permissionMinRole[permission]);
}
