import { z } from "zod";
import { contrastRatio } from "./contrast";

/**
 * Master Setting schema (DESIGN.md §6). One versioned JSON document drives every
 * editable part of the storefront except products and categories, which live in
 * their own tables.
 *
 * Every field has a character limit and every image needs alt text, so editors
 * cannot publish content that breaks the layout or accessibility.
 */

const text = (max: number) => z.string().trim().max(max, `Maximum ${max} characters`);
const required = (max: number) => text(max).min(1, "Required");

/** Internal path ("/shop/tote", "#weavers") or absolute http(s) URL. */
const href = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || v.startsWith("/") || v.startsWith("#") || /^https?:\/\//.test(v), {
    message: "Use an internal path (/...) or http(s) URL",
  });

/** Only hosts next.config allows, so a pasted URL can't break next/image. */
const imageSrc = z
  .string()
  .trim()
  .min(1, "Select an image")
  .refine((v) => v.startsWith("/images/") || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(v), {
    message: "Upload an image, or use a /images/... path",
  });

/** 0–1 from the top-left. Drives object-position so crops keep the subject in frame. */
export const focalPointSchema = z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) });

export const imageSchema = z.object({
  src: imageSrc,
  alt: required(125),
  focalPoint: focalPointSchema.optional(),
});

/** Optional art-directed image below 768px (same subject, different crop); reuses the main alt text. */
export const mobileImageSchema = z
  .object({ src: imageSrc, focalPoint: focalPointSchema.optional() })
  .nullable()
  .default(null);

export const linkSchema = z.object({
  label: required(40),
  href: href.refine((v) => v !== "", "Required"),
});

/** Footer links may be plain text until their page exists. */
const optionalLinkSchema = z.object({ label: required(40), href });

const hex = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color format #RRGGBB");

// ─── Global ─────────────────────────────────────────────────────────────────

/** Uploaded logo; null = built-in SERAYA wordmark. Alt text is the brand name. */
const logoSchema = z.object({ src: imageSrc }).nullable().default(null);

export const brandSchema = z.object({
  name: required(40),
  language: z.enum(["en", "id"]),
  logo: logoSchema,
  /** Light version for dark backgrounds (footer, header over the hero). */
  logoInverse: logoSchema,
});

export const seoSchema = z.object({
  titleDefault: required(70),
  titleTemplate: required(70).refine((v) => v.includes("%s"), "Must include %s (page title)"),
  description: required(160),
});

export const THEME_TOKENS = [
  "primary",
  "primaryHover",
  "secondary",
  "accent",
  "canvas",
  "surface",
  "line",
  "ink",
  "muted",
] as const;
export type ThemeToken = (typeof THEME_TOKENS)[number];

export const DISPLAY_FONTS = ["fraunces", "cormorant", "geist"] as const;

/** Pairs that must stay readable (WCAG AA, 4.5:1 for body-size text). */
export const CONTRAST_RULES: { fg: ThemeToken | "white"; bg: ThemeToken; label: string }[] = [
  { fg: "ink", bg: "canvas", label: "Primary text on background" },
  { fg: "muted", bg: "canvas", label: "Secondary text on background" },
  { fg: "white", bg: "primary", label: "White text on primary color" },
  { fg: "white", bg: "primaryHover", label: "White text on primary hover" },
  { fg: "white", bg: "secondary", label: "White text on secondary color" },
];

export const themeSchema = z
  .object({
    primary: hex,
    primaryHover: hex,
    secondary: hex,
    accent: hex,
    canvas: hex,
    surface: hex,
    line: hex,
    ink: hex,
    muted: hex,
    displayFont: z.enum(DISPLAY_FONTS),
  })
  .superRefine((theme, ctx) => {
    for (const rule of CONTRAST_RULES) {
      const fg = rule.fg === "white" ? "#ffffff" : theme[rule.fg];
      const ratio = contrastRatio(fg, theme[rule.bg]);
      if (ratio < 4.5) {
        ctx.addIssue({
          code: "custom",
          path: [rule.bg === "canvas" ? rule.fg : rule.bg],
          message: `${rule.label}: contrast ${ratio.toFixed(2)}:1, minimum 4.5:1`,
        });
      }
    }
  });

export const headerSchema = z.object({
  navLinks: z.array(linkSchema).min(1, "At least 1 link").max(6, "Maximum 6 links"),
  showSearch: z.boolean(),
  showAccount: z.boolean(),
  sticky: z.boolean(),
  /** Transparent header with light text over a full-bleed hero, solid once scrolled. */
  transparentOverHero: z.boolean().default(false),
  mobileTagline: text(60),
});

export const footerSchema = z.object({
  blurb: text(200),
  columns: z
    .array(z.object({ title: required(30), links: z.array(optionalLinkSchema).max(8) }))
    .max(4, "Maximum 4 columns"),
  newsletter: z.object({
    enabled: z.boolean(),
    title: required(30),
    placeholder: required(40),
    buttonLabel: required(16),
    successMessage: required(120),
  }),
  copyright: text(100),
});

export const policiesSchema = z.object({
  care: required(600),
  shipping: required(600),
});

// ─── Home blocks ────────────────────────────────────────────────────────────

const envelope = <T extends string, V extends readonly [string, ...string[]]>(type: T, variants: V) =>
  z.object({
    id: z.string().min(1),
    type: z.literal(type),
    enabled: z.boolean(),
    variant: z.enum(variants),
  });

export const heroBlockSchema = envelope("hero", ["full-bleed", "split"]).extend({
  content: z.object({
    image: imageSchema,
    mobileImage: mobileImageSchema,
    overline: text(40),
    headline: required(60),
    subcopy: text(140),
    cta: linkSchema,
  }),
  style: z.object({
    height: z.enum(["70", "80", "88", "100"]),
    overlayOpacity: z.number().min(0).max(0.8),
  }),
});

export const categoriesBlockSchema = envelope("categories", ["carousel", "grid"]).extend({
  content: z.object({ label: required(40) }),
  style: z.object({ aspectRatio: z.enum(["3:4", "4:5", "1:1"]) }),
});

export const newArrivalsBlockSchema = envelope("newArrivals", ["carousel", "grid"]).extend({
  content: z.object({
    title: required(40),
    viewAll: z.object({ enabled: z.boolean(), label: required(24), href }),
    source: z.enum(["flagged", "latest", "manual"]),
    productSlugs: z
      .array(z.string())
      .max(12)
      .refine((slugs) => new Set(slugs).size === slugs.length, "Duplicate product"),
    maxItems: z.number().int().min(2).max(12),
  }),
  style: z.object({ headerAlign: z.enum(["left", "center"]) }),
});

const featureCardSchema = z.object({ image: imageSchema, mobileImage: mobileImageSchema, title: required(24), cta: linkSchema });

export const featureDuoBlockSchema = envelope("featureDuo", ["default"]).extend({
  content: z.object({ label: required(40), cards: z.tuple([featureCardSchema, featureCardSchema]) }),
  style: z.object({
    aspectRatio: z.enum(["4:5", "1:1", "3:4"]),
    overlayOpacity: z.number().min(0).max(0.8),
  }),
});

export const weaverBlockSchema = envelope("weaver", ["image-left", "image-right"]).extend({
  content: z.object({
    image: imageSchema.nullable(),
    overline: text(40),
    quote: required(200),
    body: text(500),
    link: linkSchema.nullable(),
  }),
  style: z.object({ background: z.enum(["secondary", "surface", "ink"]) }),
});

export const giftCardBlockSchema = envelope("giftCard", ["image-right", "image-left"]).extend({
  content: z.object({
    title: required(60),
    body: text(240),
    cta: linkSchema,
    image: imageSchema,
  }),
  style: z.object({}),
});

export const blockSchemas = {
  hero: heroBlockSchema,
  categories: categoriesBlockSchema,
  newArrivals: newArrivalsBlockSchema,
  featureDuo: featureDuoBlockSchema,
  weaver: weaverBlockSchema,
  giftCard: giftCardBlockSchema,
} as const;

export const blockSchema = z.discriminatedUnion("type", [
  heroBlockSchema,
  categoriesBlockSchema,
  newArrivalsBlockSchema,
  featureDuoBlockSchema,
  weaverBlockSchema,
  giftCardBlockSchema,
]);

/** Array order is render order. Each block type appears at most once in v1. */
export const homeSchema = z.object({
  sections: z
    .array(blockSchema)
    .refine((s) => new Set(s.map((b) => b.type)).size === s.length, "Each section type can only appear once"),
});

// ─── Other pages ────────────────────────────────────────────────────────────

export const ACCORDION_KEYS = ["description", "weave", "materials", "care", "shipping"] as const;

export const productPageSchema = z.object({
  showBreadcrumb: z.boolean(),
  showSummary: z.boolean(),
  addToBagLabel: required(24),
  stockNote: text(60),
  accordions: z
    .array(z.object({ key: z.enum(ACCORDION_KEYS), label: required(40), enabled: z.boolean() }))
    .length(ACCORDION_KEYS.length)
    .refine((a) => new Set(a.map((x) => x.key)).size === a.length, "Duplicate accordion"),
  related: z.object({ enabled: z.boolean(), title: required(40), maxItems: z.number().int().min(2).max(12) }),
});

const slug = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers, and hyphens only");

export const shopPageSchema = z.object({
  overline: text(24),
  categoriesTabLabel: required(30),
  collectionsTabLabel: required(30),
  /** Extra /shop/[slug] views that group several categories, e.g. "Small Bags". */
  collections: z
    .array(z.object({ slug, label: required(30), categoryIds: z.array(z.string()).min(1, "Select at least 1 category") }))
    .max(6),
});

// ─── Root ───────────────────────────────────────────────────────────────────

export const siteSettingsSchema = z.object({
  global: z.object({
    brand: brandSchema,
    seo: seoSchema,
    theme: themeSchema,
    header: headerSchema,
    footer: footerSchema,
    policies: policiesSchema,
  }),
  pages: z.object({
    home: homeSchema,
    product: productPageSchema,
    shop: shopPageSchema,
  }),
});

export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type ThemeSettings = z.infer<typeof themeSchema>;
export type HomeBlock = z.infer<typeof blockSchema>;
export type BlockType = HomeBlock["type"];
export type BlockOf<T extends BlockType> = Extract<HomeBlock, { type: T }>;
export type ImageField = z.infer<typeof imageSchema>;
export type MobileImageField = z.infer<typeof mobileImageSchema>;
export type FocalPoint = z.infer<typeof focalPointSchema>;
export type LinkField = z.infer<typeof linkSchema>;

/**
 * Admin form groups. Each maps to one slice of the document so a form only
 * submits (and is validated against) what it edits.
 */
export const settingsGroups = {
  brand: {
    label: "Brand & SEO",
    schema: z.object({ brand: brandSchema, seo: seoSchema }),
    get: (s: SiteSettings) => ({ brand: s.global.brand, seo: s.global.seo }),
    set: (s: SiteSettings, v: { brand: SiteSettings["global"]["brand"]; seo: SiteSettings["global"]["seo"] }) => ({
      ...s,
      global: { ...s.global, ...v },
    }),
  },
  theme: {
    label: "Theme & Colors",
    schema: themeSchema,
    get: (s: SiteSettings) => s.global.theme,
    set: (s: SiteSettings, v: SiteSettings["global"]["theme"]) => ({ ...s, global: { ...s.global, theme: v } }),
  },
  header: {
    label: "Header & Navigation",
    schema: headerSchema,
    get: (s: SiteSettings) => s.global.header,
    set: (s: SiteSettings, v: SiteSettings["global"]["header"]) => ({ ...s, global: { ...s.global, header: v } }),
  },
  footer: {
    label: "Footer",
    schema: footerSchema,
    get: (s: SiteSettings) => s.global.footer,
    set: (s: SiteSettings, v: SiteSettings["global"]["footer"]) => ({ ...s, global: { ...s.global, footer: v } }),
  },
  home: {
    label: "Home Page",
    schema: homeSchema,
    get: (s: SiteSettings) => s.pages.home,
    set: (s: SiteSettings, v: SiteSettings["pages"]["home"]) => ({ ...s, pages: { ...s.pages, home: v } }),
  },
  product: {
    label: "Product Page",
    schema: productPageSchema,
    get: (s: SiteSettings) => s.pages.product,
    set: (s: SiteSettings, v: SiteSettings["pages"]["product"]) => ({ ...s, pages: { ...s.pages, product: v } }),
  },
  shop: {
    label: "Shop Page",
    schema: shopPageSchema,
    get: (s: SiteSettings) => s.pages.shop,
    set: (s: SiteSettings, v: SiteSettings["pages"]["shop"]) => ({ ...s, pages: { ...s.pages, shop: v } }),
  },
  policies: {
    label: "Policies",
    schema: policiesSchema,
    get: (s: SiteSettings) => s.global.policies,
    set: (s: SiteSettings, v: SiteSettings["global"]["policies"]) => ({ ...s, global: { ...s.global, policies: v } }),
  },
} as const;

export type SettingsGroup = keyof typeof settingsGroups;
export const SETTINGS_GROUPS = Object.keys(settingsGroups) as SettingsGroup[];

export function isSettingsGroup(value: string): value is SettingsGroup {
  return value in settingsGroups;
}
