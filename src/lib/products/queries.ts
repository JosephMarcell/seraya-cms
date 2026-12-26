import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/db";
import type { ProductRow } from "@/db/schema";
import { getSettings } from "@/lib/settings/queries";
import type { BlockOf, SiteSettings } from "@/lib/settings/schema";
import type { Category, Product, ShopView } from "./types";

/**
 * Storefront reads. Cached with the `products` tag, which every product or
 * category save expires through `updateTag` (src/lib/products/actions.ts).
 * Only `active` products are visible on the site.
 */

export const PRODUCTS_TAG = "products";

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.categoryId,
    price: row.price,
    compareAtPrice: row.compareAtPrice,
    colorway: row.colorway,
    origin: row.origin,
    weaver: row.weaver,
    colors: row.colors,
    images: row.images,
    summary: row.summary,
    description: row.description,
    weave: row.weave,
    materials: row.materials,
  };
}

const byCatalogueOrder = [asc(schema.products.sortOrder), asc(schema.products.createdAt)];

export async function getActiveProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const rows = await db
    .select()
    .from(schema.products)
    .where(eq(schema.products.status, "active"))
    .orderBy(...byCatalogueOrder);
  return rows.map(toProduct);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const rows = await db.select().from(schema.categories).orderBy(asc(schema.categories.sortOrder));
  return rows.map((c) => ({ id: c.id, slug: c.slug, label: c.label, image: c.image }));
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const [row] = await db
    .select()
    .from(schema.products)
    .where(and(eq(schema.products.slug, slug), eq(schema.products.status, "active")))
    .limit(1);
  return row ? toProduct(row) : undefined;
}

export async function getCategory(id: string): Promise<Category | undefined> {
  return (await getCategories()).find((c) => c.id === id);
}

/** Products for the home "New Arrivals" block, per its `source` setting. */
export async function getNewArrivals(content: BlockOf<"newArrivals">["content"]): Promise<Product[]> {
  const all = await getActiveProducts();
  if (content.source === "manual") {
    const bySlug = new Map(all.map((p) => [p.slug, p]));
    return content.productSlugs.flatMap((s) => bySlug.get(s) ?? []).slice(0, content.maxItems);
  }
  if (content.source === "latest") {
    return latestProducts(content.maxItems);
  }
  return (await flaggedProducts()).slice(0, content.maxItems);
}

async function flaggedProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const rows = await db
    .select()
    .from(schema.products)
    .where(and(eq(schema.products.status, "active"), eq(schema.products.isNewArrival, true)))
    .orderBy(...byCatalogueOrder);
  return rows.map(toProduct);
}

async function latestProducts(limit: number): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const rows = await db
    .select()
    .from(schema.products)
    .where(eq(schema.products.status, "active"))
    .orderBy(desc(schema.products.createdAt))
    .limit(limit);
  return rows.map(toProduct);
}

/** Same category first, then the rest of the catalogue. */
export async function getRelated(product: Product, limit: number): Promise<Product[]> {
  const others = (await getActiveProducts()).filter((p) => p.slug !== product.slug);
  const same = others.filter((p) => p.category === product.category);
  const rest = others.filter((p) => p.category !== product.category);
  return [...same, ...rest].slice(0, limit);
}

/** Every /shop/[slug]: categories plus the collections from the shop settings. */
export async function getShopSlugs(): Promise<string[]> {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  return [...categories.map((c) => c.slug), ...settings.pages.shop.collections.map((c) => c.slug)];
}

/** Resolves /shop/[slug] to a category or a collection. Pass draft settings from /preview. */
export async function getShopView(slug: string, settings?: SiteSettings): Promise<ShopView | undefined> {
  const [categories, products, resolved] = await Promise.all([
    getCategories(),
    getActiveProducts(),
    settings ? Promise.resolve(settings) : getSettings(),
  ]);
  const shop = resolved.pages.shop;

  const category = categories.find((c) => c.slug === slug);
  if (category) {
    return {
      label: category.label,
      products: products.filter((p) => p.category === category.id),
      tabs: categories.map((c) => ({ label: c.label, slug: c.slug })),
      tabsLabel: shop.categoriesTabLabel,
    };
  }
  const collection = shop.collections.find((c) => c.slug === slug);
  if (collection) {
    return {
      label: collection.label,
      products: products.filter((p) => collection.categoryIds.includes(p.category)),
      tabs: shop.collections.map((c) => ({ label: c.label, slug: c.slug })),
      tabsLabel: shop.collectionsTabLabel,
    };
  }
  return undefined;
}
