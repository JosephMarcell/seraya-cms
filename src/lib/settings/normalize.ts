import type { z } from "zod";
import { DEFAULT_SETTINGS } from "./defaults";
import {
  blockSchemas,
  brandSchema,
  footerSchema,
  headerSchema,
  policiesSchema,
  productPageSchema,
  seoSchema,
  shopPageSchema,
  siteSettingsSchema,
  themeSchema,
  type HomeBlock,
  type SiteSettings,
} from "./schema";

type Loose = Record<string, unknown> | undefined;

function part<T>(schema: z.ZodType<T>, value: unknown, fallback: T, label: string): T {
  const parsed = schema.safeParse(value);
  if (parsed.success) return parsed.data;
  if (value !== undefined) console.warn(`[settings] invalid "${label}", using default`, parsed.error.issues[0]);
  return structuredClone(fallback);
}

function sections(value: unknown): HomeBlock[] {
  if (!Array.isArray(value)) return structuredClone(DEFAULT_SETTINGS.pages.home.sections);
  const seen = new Set<string>();
  const out: HomeBlock[] = [];
  for (const raw of value) {
    const type = (raw as { type?: string })?.type;
    if (!type || !(type in blockSchemas) || seen.has(type)) {
      console.warn(`[settings] skipped unknown or duplicate block "${type}"`);
      continue;
    }
    const schema = blockSchemas[type as keyof typeof blockSchemas] as unknown as z.ZodType<HomeBlock>;
    const parsed = schema.safeParse(raw);
    if (parsed.success) {
      out.push(parsed.data);
    } else {
      // A broken block falls back to its default content but keeps position and visibility.
      console.warn(`[settings] invalid block "${type}", using default`, parsed.error.issues[0]);
      const fallback = DEFAULT_SETTINGS.pages.home.sections.find((b) => b.type === type);
      if (fallback) out.push({ ...structuredClone(fallback), enabled: (raw as { enabled?: boolean }).enabled !== false });
    }
    seen.add(type);
  }
  return out;
}

/**
 * Reads a stored settings document. Never throws: every invalid part falls back
 * to its default so a bad save can't take the storefront down (DESIGN.md §6.6).
 */
export function normalizeSettings(data: unknown): SiteSettings {
  const whole = siteSettingsSchema.safeParse(data);
  if (whole.success) return whole.data;

  const d = (data ?? {}) as { global?: Loose; pages?: Loose };
  const g = d.global ?? {};
  const p = d.pages ?? {};
  const D = DEFAULT_SETTINGS;
  return {
    global: {
      brand: part(brandSchema, g.brand, D.global.brand, "brand"),
      seo: part(seoSchema, g.seo, D.global.seo, "seo"),
      theme: part(themeSchema, g.theme, D.global.theme, "theme"),
      header: part(headerSchema, g.header, D.global.header, "header"),
      footer: part(footerSchema, g.footer, D.global.footer, "footer"),
      policies: part(policiesSchema, g.policies, D.global.policies, "policies"),
    },
    pages: {
      home: { sections: sections((p.home as Loose)?.sections) },
      product: part(productPageSchema, p.product, D.pages.product, "product page"),
      shop: part(shopPageSchema, p.shop, D.pages.shop, "shop page"),
    },
  };
}
