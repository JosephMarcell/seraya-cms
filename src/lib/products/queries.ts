import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/db";
import type { ProductRow } from "@/db/schema";
import { defaultBlock } from "@/lib/settings/defaults";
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

/**
 * Products for the home "New Arrivals" block, per its `source` setting.
 * The block shows `maxItems`; /shop passes `Infinity` for the full list.
 */
export async function getNewArrivals(
  content: BlockOf<"newArrivals">["content"],
  limit: number = content.maxItems,
): Promise<Product[]> {
  if (content.source === "manual") {
    const bySlug = new Map((await getActiveProducts()).map((p) => [p.slug, p]));
    const slugs = Array.from(new Set(content.productSlugs));
    return slugs.flatMap((s) => bySlug.get(s) ?? []).slice(0, limit);
  }
  const products = content.source === "latest" ? await latestProducts() : await flaggedProducts();
  return products.slice(0, limit);
}

/**
 * The /shop page: every active product, new arrivals first (per the home block's
 * source setting), then the rest of the catalogue. Pass draft settings from /preview.
 */
export async function getShopAllView(settings?: SiteSettings): Promise<ShopView> {
  const resolved = settings ?? (await getSettings());
  const block = resolved.pages.home.sections.find((b): b is BlockOf<"newArrivals"> => b.type === "newArrivals");
  const content = block?.content ?? defaultBlock("newArrivals").content;

  if (content.source === "latest") {
    const [products, categories] = await Promise.all([latestProducts(), getCategories()]);
    return {
      label: "All Products",
      products,
      tabs: [ALL_TAB, ...categories.map((c) => ({ label: c.label, slug: c.slug }))],
      tabsLabel: resolved.pages.shop.categoriesTabLabel,
    };
  }

  const [fresh, all, categories] = await Promise.all([getNewArrivals(content, Infinity), getActiveProducts(), getCategories()]);
  const freshSlugs = new Set(fresh.map((p) => p.slug));
  return {
    label: "All Products",
    products: [...fresh, ...all.filter((p) => !freshSlugs.has(p.slug))],
    tabs: [ALL_TAB, ...categories.map((c) => ({ label: c.label, slug: c.slug }))],
    tabsLabel: resolved.pages.shop.categoriesTabLabel,
  };
}

/** "All" tab in the category switcher; its empty slug links to /shop. */
const ALL_TAB = { label: "All", slug: "" };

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

async function latestProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  const rows = await db
    .select()
    .from(schema.products)
    .where(eq(schema.products.status, "active"))
    .orderBy(desc(schema.products.createdAt), ...byCatalogueOrder);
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
      tabs: [ALL_TAB, ...categories.map((c) => ({ label: c.label, slug: c.slug }))],
      tabsLabel: shop.categoriesTabLabel,
    };
  }
  const collection = shop.collections.find((c) => c.slug === slug);
  if (collection) {
    return {
      label: collection.label,
      products: products.filter((p) => collection.categoryIds.includes(p.category)),
      tabs: [ALL_TAB, ...shop.collections.map((c) => ({ label: c.label, slug: c.slug }))],
      tabsLabel: shop.collectionsTabLabel,
    };
  }
  return undefined;
}
