/**
 * Seeds the first admin account, categories, products and the first settings.
 *   npm run db:seed            insert missing rows, keep existing ones
 *   npm run db:seed -- --reset  wipe catalogue + settings first (accounts and audit log are kept)
 *
 * The first admin is created from ADMIN_EMAIL + ADMIN_PASSWORD only when no account exists yet.
 */
import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "../src/db/schema";
import { CATEGORIES, NEW_ARRIVAL_SLUGS, PRODUCTS } from "../src/db/seed-data";
import { DEFAULT_SETTINGS } from "../src/lib/settings/defaults";
import { hashPassword, PASSWORD_MIN } from "../src/lib/auth/password";
import { siteSettingsSchema } from "../src/lib/settings/schema";

const db = drizzle({ client: neon(process.env.DATABASE_URL!), schema, casing: "snake_case" });

async function main() {
  if (process.argv.includes("--reset")) {
    await db.execute(sql`truncate ${schema.products}, ${schema.categories}, ${schema.siteSettings} restart identity cascade`);
    console.log("reset: tables truncated");
  }

  const [{ users }] = await db.select({ users: sql<number>`count(*)::int` }).from(schema.adminUsers);
  if (users === 0) {
    const email = (process.env.ADMIN_EMAIL ?? "admin@seraya.local").trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD ?? "";
    if (password.length < PASSWORD_MIN) throw new Error(`Set ADMIN_PASSWORD (${PASSWORD_MIN}+ characters) to create the first admin`);
    await db.insert(schema.adminUsers).values({ email, name: "Admin", role: "admin", passwordHash: await hashPassword(password) });
    console.log(`first admin created: ${email}`);
  }

  await db
    .insert(schema.categories)
    .values(CATEGORIES.map((c, i) => ({ id: c.id, slug: c.slug, label: c.label, image: c.image, sortOrder: i })))
    .onConflictDoNothing();

  await db
    .insert(schema.products)
    .values(
      PRODUCTS.map((p, i) => ({
        slug: p.slug,
        name: p.name,
        categoryId: p.category,
        price: p.price,
        colorway: p.colorway,
        origin: p.origin,
        weaver: p.weaver ?? null,
        colors: p.colors,
        images: p.images,
        summary: p.summary,
        description: p.description,
        weave: p.weave,
        materials: p.materials,
        status: "active" as const,
        isNewArrival: NEW_ARRIVAL_SLUGS.includes(p.slug),
        sortOrder: i,
      })),
    )
    .onConflictDoNothing({ target: schema.products.slug });

  // The defaults must satisfy the same schema the admin enforces.
  const settings = siteSettingsSchema.parse(DEFAULT_SETTINGS);
  await db
    .insert(schema.siteSettings)
    .values({ status: "published", data: settings, publishedAt: new Date() })
    .onConflictDoNothing();
  // The long-lived draft starts as a copy of what is live.
  const [live] = await db.select({ data: schema.siteSettings.data }).from(schema.siteSettings).where(sql`${schema.siteSettings.status} = 'published'`);
  await db.insert(schema.siteSettings).values({ status: "draft", data: live.data }).onConflictDoNothing();

  const [{ count: userCount }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.adminUsers);
  const [{ count: productCount }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.products);
  const [{ count: categoryCount }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.categories);
  const versions = await db.select({ status: schema.siteSettings.status }).from(schema.siteSettings);
  console.log(`seeded: ${userCount} admin users, ${categoryCount} categories, ${productCount} products, settings: ${versions.map((v) => v.status).join(", ")}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
