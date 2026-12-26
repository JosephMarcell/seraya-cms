import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export type StoredImage = {
  src: string;
  alt: string;
  /** 0–1 from the top-left; drives object-position so crops keep the subject. */
  focalPoint?: { x: number; y: number };
};

// ─── Admin accounts ─────────────────────────────────────────────────────────

export const adminRole = pgEnum("admin_role", ["admin", "editor"]);

/** `editor` can edit drafts; `admin` can also publish, manage live products and users. */
export const adminUsers = pgTable("admin_users", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  name: text().notNull(),
  /** scrypt$N$r$p$salt$hash (src/lib/auth/password.ts) */
  passwordHash: text().notNull(),
  role: adminRole().notNull().default("editor"),
  active: boolean().notNull().default(true),
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  lastLoginAt: timestamp({ withTimezone: true }),
});

/** Who changed what, shown in the admin activity log. */
export const auditLog = pgTable(
  "audit_log",
  {
    id: serial().primaryKey(),
    userId: uuid().references(() => adminUsers.id, { onDelete: "set null" }),
    action: text().notNull(),
    summary: text().notNull(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("audit_log_created_at").on(t.createdAt)],
);

// ─── Master Setting ─────────────────────────────────────────────────────────

export const settingsStatus = pgEnum("settings_status", ["draft", "published", "archived"]);

/**
 * Versioned settings document. One long-lived `draft` row and at most one
 * `published` row; every publish copies the draft into a new published row and
 * archives the previous one (history for rollback).
 */
export const siteSettings = pgTable(
  "site_settings",
  {
    id: serial().primaryKey(),
    status: settingsStatus().notNull(),
    data: jsonb().$type<unknown>().notNull(),
    /** Draft only: bumps when the draft is replaced wholesale (discard, revert) so open forms reload. */
    revision: integer().notNull().default(0),
    updatedBy: uuid().references(() => adminUsers.id, { onDelete: "set null" }),
    publishedBy: uuid().references(() => adminUsers.id, { onDelete: "set null" }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    publishedAt: timestamp({ withTimezone: true }),
  },
  (t) => [
    uniqueIndex("site_settings_one_live").on(t.status).where(sql`${t.status} in ('draft', 'published')`),
    index("site_settings_published_at").on(t.publishedAt),
  ],
);

// ─── Catalogue ──────────────────────────────────────────────────────────────

export const categories = pgTable("categories", {
  /** Stable id used by products and collections, e.g. "tote". */
  id: text().primaryKey(),
  /** URL segment for /shop/[slug]. */
  slug: text().notNull().unique(),
  label: text().notNull(),
  image: jsonb().$type<StoredImage>().notNull(),
  sortOrder: integer().notNull().default(0),
});

export const productStatus = pgEnum("product_status", ["draft", "active", "archived"]);

export const products = pgTable(
  "products",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    categoryId: text()
      .notNull()
      .references(() => categories.id, { onUpdate: "cascade", onDelete: "restrict" }),
    /** Whole rupiah. */
    price: integer().notNull(),
    compareAtPrice: integer(),
    colorway: text().notNull().default(""),
    origin: text().notNull().default(""),
    weaver: text(),
    colors: text().array().notNull().default(sql`'{}'::text[]`),
    /** Ordered gallery; index 0 is the main image, index 1 the hover image. */
    images: jsonb().$type<StoredImage[]>().notNull().default([]),
    summary: text().notNull().default(""),
    description: text().notNull().default(""),
    weave: text().notNull().default(""),
    materials: text().notNull().default(""),
    status: productStatus().notNull().default("draft"),
    isNewArrival: boolean().notNull().default(false),
    sortOrder: integer().notNull().default(0),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("products_category").on(t.categoryId), index("products_status").on(t.status)],
);

export type AdminUserRow = typeof adminUsers.$inferSelect;
export type AdminRole = (typeof adminRole.enumValues)[number];
export type CategoryRow = typeof categories.$inferSelect;
export type ProductRow = typeof products.$inferSelect;
export type NewProductRow = typeof products.$inferInsert;
