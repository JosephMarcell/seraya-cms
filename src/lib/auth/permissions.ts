/**
 * Role permissions. Pure data so both server (enforcement) and client
 * (hiding buttons) use the same rules. The server is the only real check.
 */

export type Role = "admin" | "editor";

const RULES = {
  /** Edit the settings draft, discard it, restore an old version into it. */
  "settings.edit": ["admin", "editor"],
  /** Push the draft live. */
  "settings.publish": ["admin"],
  /** Create products and edit ones that are not live (draft / archived), without making them live. */
  "products.editDraft": ["admin", "editor"],
  /** Edit or activate live products, delete products. Product saves go live immediately. */
  "products.live": ["admin"],
  "categories.manage": ["admin"],
  "users.manage": ["admin"],
  "audit.view": ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof RULES;

export function can(role: Role | undefined, permission: Permission): boolean {
  return role !== undefined && (RULES[permission] as readonly Role[]).includes(role);
}

export const ROLE_LABELS: Record<Role, string> = { admin: "Admin", editor: "Editor" };
