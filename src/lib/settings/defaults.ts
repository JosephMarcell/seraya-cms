import type { BlockOf, BlockType, HomeBlock, SiteSettings, ThemeSettings } from "./schema";

/**
 * Brand defaults. Used as the seed, as the fallback when a stored value is
 * invalid, and as the "Reset to brand default" target in the admin.
 * Copy matches the storefront as it shipped before the Master Setting.
 */

export const DEFAULT_THEME: ThemeSettings = {
  primary: "#b5462b",
  primaryHover: "#963822",
  secondary: "#2f5d46",
  accent: "#e3a72f",
  canvas: "#faf7f2",
  surface: "#efebe5",
  line: "#e2ddd5",
  ink: "#1c1a17",
  muted: "#6e675f",
  displayFont: "fraunces",
};

export const DEFAULT_BLOCKS: { [T in BlockType]: BlockOf<T> } = {
  hero: {
    id: "home-hero",
    type: "hero",
    enabled: true,
    variant: "full-bleed",
    content: {
      image: {
        src: "/images/hero_alt_leaves_crisp.jpg",
        alt: "Hand-woven terracotta and natural rattan Bunga Tote centered on broad tropical forest leaves in crisp morning sunlight",
      },
      mobileImage: null,
      overline: "",
      headline: "Carry the forest.",
      subcopy: "",
      cta: { label: "Shop Now", href: "#new-arrivals" },
    },
    style: { height: "88", overlayOpacity: 0.62 },
  },
  categories: {
    id: "home-categories",
    type: "categories",
    enabled: true,
    variant: "carousel",
    content: { label: "Bag categories" },
    style: { aspectRatio: "3:4" },
  },
  newArrivals: {
    id: "home-new-arrivals",
    type: "newArrivals",
    enabled: true,
    variant: "carousel",
    content: {
      title: "Discover New Arrivals",
      viewAll: { enabled: true, label: "View all", href: "#new-arrivals" },
      source: "flagged",
      productSlugs: [],
      maxItems: 4,
    },
    style: { headerAlign: "left" },
  },
  featureDuo: {
    id: "home-feature-duo",
    type: "featureDuo",
    enabled: true,
    variant: "default",
    content: {
      label: "Shop by size",
      cards: [
        {
          title: "Small Bag",
          cta: { label: "Shop Now", href: "/shop/small-bags" },
          mobileImage: null,
          image: {
            src: "/images/feature_small_bag_v2.jpg",
            alt: "Two feet in linen trousers and leather sandals on sunlit grass beside a small woven rattan sling bag",
          },
        },
        {
          title: "Large Bag",
          cta: { label: "Shop Now", href: "/shop/large-bags" },
          mobileImage: null,
          image: {
            src: "/images/feature_large_bag.jpg",
            alt: "Large woven bag lying on a green shrub, seen from directly above",
          },
        },
      ],
    },
    style: { aspectRatio: "4:5", overlayOpacity: 0.5 },
  },
  weaver: {
    id: "home-weaver",
    type: "weaver",
    enabled: true,
    variant: "image-left",
    content: {
      image: null,
      overline: "Meet the Weaver",
      quote: "“Every bunga pattern remembers the river bend where we gathered the rattan.”",
      body: "Ibu Rinda leads a twelve-woman weaving collective in Sungai Utik, West Kalimantan. Each Bunga Tote takes nine days of harvesting, sun-drying, dyeing, and tight hand-plaiting.",
      link: { label: "Read their story", href: "/products/bunga-tote" },
    },
    style: { background: "secondary" },
  },
  giftCard: {
    id: "home-gift-card",
    type: "giftCard",
    enabled: true,
    variant: "image-right",
    content: {
      title: "The best kind of gift",
      body: "",
      cta: { label: "Get Gift Card", href: "#gift-card" },
      image: {
        src: "/images/seraya_gift_card_blank.jpg",
        alt: "Seraya gift card in textured forest green cardstock with an embossed weave border",
      },
    },
    style: {},
  },
};

export const BLOCK_LABELS: Record<BlockType, string> = {
  hero: "Hero",
  categories: "Categories",
  newArrivals: "New Arrivals",
  featureDuo: "Feature Duo",
  weaver: "Meet the Weaver",
  giftCard: "Gift Card",
};

export const BLOCK_ORDER: BlockType[] = ["hero", "categories", "newArrivals", "featureDuo", "weaver", "giftCard"];

export function defaultBlock<T extends BlockType>(type: T): BlockOf<T> {
  return structuredClone(DEFAULT_BLOCKS[type]);
}

export const DEFAULT_SETTINGS: SiteSettings = {
  global: {
    brand: { name: "Seraya", language: "en", logo: null, logoInverse: null },
    seo: {
      titleDefault: "Seraya — Handwoven in Borneo",
      titleTemplate: "%s — Seraya",
      description: "Modern bags woven by hand by Indigenous communities of the Borneo interior.",
    },
    theme: DEFAULT_THEME,
    header: {
      navLinks: [
        { label: "Shop", href: "/#new-arrivals" },
        { label: "Small Bags", href: "/shop/small-bags" },
        { label: "Large Bags", href: "/shop/large-bags" },
        { label: "Our Weavers", href: "/#weavers" },
      ],
      showSearch: true,
      showAccount: true,
      transparentOverHero: false,
      sticky: true,
      mobileTagline: "Borneo Interior · Direct to Customer",
    },
    footer: {
      blurb: "Hand-woven everyday bags crafted with Indigenous communities of the Borneo interior.",
      columns: [
        {
          title: "Shop",
          links: [
            { label: "New Arrivals", href: "/#new-arrivals" },
            { label: "Small Bags", href: "/shop/small-bags" },
            { label: "Large Bags", href: "/shop/large-bags" },
          ],
        },
        {
          title: "Craft",
          links: [
            { label: "Our Weavers", href: "/#weavers" },
            { label: "Sungai Utik", href: "/#weavers" },
            { label: "Care Guide", href: "" },
          ],
        },
      ],
      newsletter: {
        enabled: true,
        title: "Field Notes",
        placeholder: "Your email address",
        buttonLabel: "Join",
        successMessage: "Thank you. Field notes will reach your inbox soon.",
      },
      copyright: "© 2026 Seraya. All rights reserved.",
    },
    policies: {
      care: "Wipe gently with a dry or slightly damp cloth. Air dry away from direct heat.",
      shipping: "Complimentary courier delivery across Indonesia. 14-day returns in original unworn condition.",
    },
  },
  pages: {
    home: { sections: BLOCK_ORDER.map((type) => DEFAULT_BLOCKS[type]) as HomeBlock[] },
    product: {
      showBreadcrumb: true,
      showSummary: true,
      addToBagLabel: "Add to Bag",
      stockNote: "In stock · ships in 2 days",
      accordions: [
        { key: "description", label: "Description", enabled: true },
        { key: "weave", label: "The Weave & Weaver", enabled: true },
        { key: "materials", label: "Materials & Dimensions", enabled: true },
        { key: "care", label: "Care", enabled: true },
        { key: "shipping", label: "Shipping & Returns", enabled: true },
      ],
      related: { enabled: true, title: "You may also like", maxItems: 8 },
    },
    shop: {
      overline: "Shop",
      categoriesTabLabel: "Categories",
      collectionsTabLabel: "Bag sizes",
      collections: [
        { slug: "small-bags", label: "Small Bags", categoryIds: ["sling", "clutch"] },
        { slug: "large-bags", label: "Large Bags", categoryIds: ["tote", "backpack"] },
      ],
    },
  },
};
