import "server-only";
import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, schema } from "@/db";
import { DEFAULT_SETTINGS } from "./defaults";
import { normalizeSettings } from "./normalize";
import type { SiteSettings } from "./schema";

export const SETTINGS_TAG = "settings";

/**
 * Published settings rendered by the public storefront (/, /products, /shop).
 * Publishing expires the `settings` tag (src/lib/settings/actions.ts).
 * Unpublished drafts are read directly via getAdminSettings() under /preview.
 */
export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);

  try {
    const rows = await db
      .select({ data: schema.siteSettings.data })
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.status, "published"));
    cacheLife("max");
    return rows[0] ? normalizeSettings(rows[0].data) : DEFAULT_SETTINGS;
  } catch (error) {
    // Database unreachable: render brand defaults and retry soon instead of caching them for good.
    console.error("[settings] failed to load, using defaults", error);
    cacheLife("seconds");
    return DEFAULT_SETTINGS;
  }
}
