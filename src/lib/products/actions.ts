"use server";

import { and, count, eq, ne } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { invalid, UNAUTHORIZED, type ActionResult } from "@/lib/action-result";
import { logAudit } from "@/lib/audit";
import { can } from "@/lib/auth/permissions";
import { getActor } from "@/lib/auth/session";
import { PRODUCTS_TAG } from "./queries";
import { categoryInputSchema, productInputSchema } from "./schema";

const LIVE_ONLY_ADMIN = "Produk aktif tampil langsung di website, jadi hanya admin yang bisa mengubah atau mengaktifkannya. Simpan sebagai Draft dan minta admin mengaktifkan.";

/**
 * Creates (id = null) or updates a product, then expires every cached catalogue read.
 * Saves go live immediately, so editors may only work on products that are not active.
 */
export async function saveProduct(id: string | null, input: unknown): Promise<ActionResult> {
  const actor = await getActor("products.editDraft");
  if (!actor) return UNAUTHORIZED;
  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  const [existing] = id
    ? await db.select({ status: schema.products.status, name: schema.products.name }).from(schema.products).where(eq(schema.products.id, id))
    : [];
  if (id && !existing) return { ok: false, message: "Produk tidak ditemukan." };
  if (!can(actor.role, "products.live") && (data.status === "active" || existing?.status === "active")) {
    return { ok: false, message: LIVE_ONLY_ADMIN, fieldErrors: data.status === "active" ? { status: "Hanya admin" } : undefined };
  }

  const [clash] = await db
    .select({ id: schema.products.id })
    .from(schema.products)
    .where(id ? and(eq(schema.products.slug, data.slug), ne(schema.products.id, id)) : eq(schema.products.slug, data.slug));
  if (clash) return { ok: false, message: "Slug sudah dipakai produk lain.", fieldErrors: { slug: "Slug sudah dipakai" } };

  const [category] = await db
    .select({ id: schema.categories.id })
    .from(schema.categories)
    .where(eq(schema.categories.id, data.categoryId));
  if (!category) return { ok: false, message: "Kategori tidak ditemukan.", fieldErrors: { categoryId: "Kategori tidak ditemukan" } };

  let savedId = id;
  if (id) {
    await db.update(schema.products).set({ ...data, updatedAt: new Date() }).where(eq(schema.products.id, id));
    const statusNote = existing.status !== data.status ? ` (status ${existing.status} → ${data.status})` : "";
    await logAudit(actor.id, "product.update", `Mengubah produk ${data.name}${statusNote}`);
  } else {
    const [created] = await db.insert(schema.products).values(data).returning({ id: schema.products.id });
    savedId = created.id;
    await logAudit(actor.id, "product.create", `Menambah produk ${data.name} (${data.status})`);
  }

  updateTag(PRODUCTS_TAG);
  if (!id) redirect(`/admin/products/${savedId}?created=1`);
  return { ok: true, message: data.status === "active" ? "Produk tersimpan dan tampil di website." : "Produk tersimpan." };
}

/** Hard delete (admin only). Prefer archiving products that have been sold. */
export async function deleteProduct(id: string): Promise<ActionResult> {
  const actor = await getActor("products.live");
  if (!actor) return { ok: false, message: "Hanya admin yang bisa menghapus produk." };
  const [deleted] = await db.delete(schema.products).where(eq(schema.products.id, id)).returning({ name: schema.products.name });
  if (deleted) await logAudit(actor.id, "product.delete", `Menghapus produk ${deleted.name}`);
  updateTag(PRODUCTS_TAG);
  redirect("/admin/products");
}

/** Creates or updates a category (admin only, categories are always live). `originalId` is null for a new category. */
export async function saveCategory(originalId: string | null, input: unknown): Promise<ActionResult> {
  const actor = await getActor("categories.manage");
  if (!actor) return { ok: false, message: "Hanya admin yang bisa mengelola kategori." };
  const parsed = categoryInputSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const data = parsed.data;

  const existing = await db.select({ id: schema.categories.id, slug: schema.categories.slug }).from(schema.categories);
  const others = existing.filter((c) => c.id !== originalId);
  if (others.some((c) => c.id === data.id)) return { ok: false, message: "ID kategori sudah dipakai.", fieldErrors: { id: "Sudah dipakai" } };
  if (others.some((c) => c.slug === data.slug)) return { ok: false, message: "Slug kategori sudah dipakai.", fieldErrors: { slug: "Sudah dipakai" } };

  if (originalId) {
    // Product foreign keys follow an id change (ON UPDATE CASCADE).
    await db.update(schema.categories).set(data).where(eq(schema.categories.id, originalId));
    await logAudit(actor.id, "category.update", `Mengubah kategori ${data.label}`);
  } else {
    await db.insert(schema.categories).values(data);
    await logAudit(actor.id, "category.create", `Menambah kategori ${data.label}`);
  }
  updateTag(PRODUCTS_TAG);
  return { ok: true, message: "Kategori tersimpan." };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const actor = await getActor("categories.manage");
  if (!actor) return { ok: false, message: "Hanya admin yang bisa mengelola kategori." };
  const [{ n }] = await db.select({ n: count() }).from(schema.products).where(eq(schema.products.categoryId, id));
  if (n > 0) return { ok: false, message: `Kategori masih dipakai ${n} produk. Pindahkan produknya dulu.` };
  const [deleted] = await db.delete(schema.categories).where(eq(schema.categories.id, id)).returning({ label: schema.categories.label });
  if (deleted) await logAudit(actor.id, "category.delete", `Menghapus kategori ${deleted.label}`);
  updateTag(PRODUCTS_TAG);
  return { ok: true, message: "Kategori dihapus." };
}
