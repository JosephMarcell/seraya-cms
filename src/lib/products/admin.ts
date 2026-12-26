import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { CategoryRow, ProductRow } from "@/db/schema";
import { verifySession } from "@/lib/auth/session";

/** Uncached admin reads (all statuses). Callers must be behind a Suspense boundary. */

export async function listProductsForAdmin(): Promise<(ProductRow & { categoryLabel: string })[]> {
  await verifySession();
  const rows = await db
    .select({ product: schema.products, categoryLabel: schema.categories.label })
    .from(schema.products)
    .innerJoin(schema.categories, eq(schema.products.categoryId, schema.categories.id))
    .orderBy(asc(schema.categories.sortOrder), asc(schema.products.sortOrder), asc(schema.products.name));
  return rows.map((r) => ({ ...r.product, categoryLabel: r.categoryLabel }));
}

export async function getProductForAdmin(id: string): Promise<ProductRow | undefined> {
  await verifySession();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const [row] = await db.select().from(schema.products).where(eq(schema.products.id, id));
  return row;
}

export async function listCategoriesForAdmin(): Promise<CategoryRow[]> {
  await verifySession();
  return db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder));
}
