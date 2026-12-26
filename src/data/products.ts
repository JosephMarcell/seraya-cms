/**
 * Product catalogue, taken from the Stitch "Product Assets Library" screen:
 * 16 products, 4 categories, 4 photos each (main · worn · top · side).
 *
 * Only Bunga Tote has full copy in the design. Copy for the other products is
 * placeholder text written from the asset captions (colorway + origin) and
 * should be replaced with real product data.
 */

export type CategoryId = "tote" | "sling" | "backpack" | "clutch";

export type ColorName =
  | "Terracotta"
  | "Forest"
  | "Natural Sand"
  | "Charcoal"
  | "Turmeric";

export interface ProductImage {
  src: string;
  alt: string;
}

export interface Product {
  slug: string;
  name: string;
  category: CategoryId;
  price: number;
  /** Colorway caption from the assets library, e.g. "Charcoal & Turmeric". */
  colorway: string;
  /** Place the weave comes from, e.g. "Sungai Utik". */
  origin: string;
  /** Named weaver, only when the design credits one. */
  weaver?: string;
  colors: ColorName[];
  /** Ordered gallery. Index 0 is the main studio shot, index 1 is the hover image. */
  images: ProductImage[];
  summary: string;
  description: string;
  weave: string;
  materials: string;
}

export interface Category {
  id: CategoryId;
  label: string;
  image: ProductImage;
  /** URL segment for /shop/[category]. */
  slug: string;
}

export const CATEGORIES: Category[] = [
  {
    id: "tote",
    label: "Totebag",
    slug: "totebag",
    image: {
      src: "/images/cat_tote_sand_collage_clean.jpg",
      alt: "Top-down flat-lay of five hand-woven rattan tote bags on a warm sand surface",
    },
  },
  {
    id: "sling",
    label: "Sling",
    slug: "sling",
    image: {
      src: "/images/cat_sling_forest_stack.jpg",
      alt: "Three hand-woven rattan sling bags stacked on a forest green surface",
    },
  },
  {
    id: "backpack",
    label: "Backpack",
    slug: "backpack",
    image: {
      src: "/images/cat_backpack_sand_pair.jpg",
      alt: "Two hand-woven rattan backpacks flanking a botanical stem on a sand surface",
    },
  },
  {
    id: "clutch",
    label: "Clutch",
    slug: "clutch",
    image: {
      src: "/images/cat_clutch_grass_topdown.jpg",
      alt: "Hand-woven natural and terracotta rattan clutch laid flat on green grass",
    },
  },
];

export const POLICIES = {
  care: "Wipe gently with a dry or slightly damp cloth. Air dry away from direct heat.",
  shipping:
    "Complimentary courier delivery across Indonesia. 14-day returns in original unworn condition.",
};

/** Builds the 4-angle set from the assets library naming convention. */
function photoSet(base: string, name: string, colorway: string): ProductImage[] {
  return [
    { src: `/images/${base}.jpg`, alt: `${name} in ${colorway.toLowerCase()} rattan, front view` },
    { src: `/images/${base}_worn.jpg`, alt: `${name} being worn` },
    { src: `/images/${base}_top.jpg`, alt: `${name} seen from above` },
    { src: `/images/${base}_side.jpg`, alt: `${name} side profile` },
  ];
}

const COPY: Record<CategoryId, (p: { name: string; origin: string }) => Pick<Product, "summary" | "description" | "weave" | "materials">> = {
  tote: ({ origin }) => ({
    summary: `A structured everyday tote, hand-plaited from rattan in ${origin}. Room for a laptop, a water bottle and the day's essentials.`,
    description: "Clean, lightweight silhouette with reinforced braided handles and an open top for quick access.",
    weave: `Hand-plaited by weavers in ${origin} using traditional motif plaiting.`,
    materials: "Hand-plaited rattan, natural dyes, leather-wrapped handles.",
  }),
  sling: ({ origin }) => ({
    summary: `A compact crossbody, hand-woven in ${origin}. Sized for a phone, wallet and keys, with an adjustable leather strap.`,
    description: "Structured box shape with a toggle closure and a long adjustable strap for crossbody or shoulder wear.",
    weave: `Hand-woven by weavers in ${origin}.`,
    materials: "Hand-woven rattan, natural dyes, leather strap and toggle.",
  }),
  backpack: ({ origin }) => ({
    summary: `A hand-woven rattan backpack from ${origin}. A flap top, buckled straps and enough room for an everyday carry.`,
    description: "Flap-top backpack with buckled closure, padded leather shoulder straps and a front pocket.",
    weave: `Hand-woven by weavers in ${origin}.`,
    materials: "Hand-woven rattan, natural dyes, leather straps and buckles.",
  }),
  clutch: ({ origin }) => ({
    summary: `A slim hand-woven clutch from ${origin}. Fits a phone, cards and the small things for an evening out.`,
    description: "Rigid envelope shape with a toggle closure. Carry it in hand or tuck it into a larger bag.",
    weave: `Hand-woven by weavers in ${origin}.`,
    materials: "Hand-woven rattan, natural dyes, rattan toggle.",
  }),
};

type Seed = Omit<Product, "images" | "summary" | "description" | "weave" | "materials"> & {
  photoBase: string;
} & Partial<Pick<Product, "images" | "summary" | "description" | "weave" | "materials">>;

const SEEDS: Seed[] = [
  // Totebag
  {
    slug: "bunga-tote",
    name: "Bunga Tote",
    category: "tote",
    price: 1_250_000,
    colorway: "Terracotta",
    origin: "Sungai Utik",
    weaver: "Ibu Rinda",
    colors: ["Terracotta", "Forest", "Natural Sand"],
    photoBase: "prod_bunga_tote",
    summary:
      "A structured everyday tote plaited from forest rattan and dyed with natural roots. Sized for a 13-inch laptop, water bottle, and daily essentials.",
    description:
      "Clean, lightweight silhouette with reinforced braided handles and an unbleached organic cotton interior slip pocket.",
    weave:
      "Woven over 9 days in Sungai Utik, West Kalimantan by Ibu Rinda using traditional bunga motif plaiting.",
    materials:
      "34 × 28 × 14 cm · Weight 420g · Wild-harvested Borneo rattan, natural root dyes, organic cotton lining.",
  },
  { slug: "rimba-tote", name: "Rimba Tote", category: "tote", price: 1_320_000, colorway: "Forest", origin: "Sungai Utik", colors: ["Forest"], photoBase: "prod_tote_forest" },
  { slug: "kayan-tote", name: "Kayan Tote", category: "tote", price: 1_290_000, colorway: "Charcoal", origin: "Mahakam", colors: ["Charcoal"], photoBase: "prod_tote_charcoal" },
  { slug: "sintang-tote", name: "Sintang Tote", category: "tote", price: 1_180_000, colorway: "Natural Sand", origin: "Sintang", colors: ["Natural Sand"], photoBase: "prod_tote_natural" },
  { slug: "meratus-tote", name: "Meratus Tote", category: "tote", price: 1_350_000, colorway: "Turmeric", origin: "Meratus", colors: ["Turmeric"], photoBase: "prod_tote_turmeric" },
  // Sling
  { slug: "kelirai-sling", name: "Kelirai Sling", category: "sling", price: 890_000, colorway: "Charcoal & Turmeric", origin: "Sungai Utik", colors: ["Charcoal", "Terracotta"], photoBase: "prod_kelirai_sling" },
  { slug: "belayan-sling", name: "Belayan Sling", category: "sling", price: 840_000, colorway: "Terracotta", origin: "Kutai Barat", colors: ["Terracotta"], photoBase: "prod_sling_terracotta" },
  { slug: "mahakam-sling", name: "Mahakam Sling", category: "sling", price: 920_000, colorway: "Forest", origin: "Mahakam Ulu", colors: ["Forest"], photoBase: "prod_sling_forest" },
  // Backpack
  { slug: "utik-backpack", name: "Utik Backpack", category: "backpack", price: 1_650_000, colorway: "Forest", origin: "Sungai Utik", colors: ["Forest", "Charcoal"], photoBase: "prod_utik_backpack" },
  { slug: "kayan-heritage-pack", name: "Kayan Heritage Pack", category: "backpack", price: 1_680_000, colorway: "Terracotta", origin: "Kapuas Hulu", colors: ["Terracotta"], photoBase: "prod_backpack_terracotta" },
  { slug: "baleh-backpack", name: "Baleh Backpack", category: "backpack", price: 1_720_000, colorway: "Charcoal", origin: "Baleh", colors: ["Charcoal"], photoBase: "prod_backpack_charcoal" },
  // Clutch
  { slug: "kapuas-clutch", name: "Kapuas Clutch", category: "clutch", price: 680_000, colorway: "Natural & Terracotta", origin: "Kapuas", colors: ["Natural Sand", "Terracotta", "Forest", "Charcoal"], photoBase: "prod_kapuas_clutch" },
  { slug: "rimba-clutch", name: "Rimba Clutch", category: "clutch", price: 710_000, colorway: "Forest", origin: "Danau Sentarum", colors: ["Forest"], photoBase: "prod_clutch_forest" },
  { slug: "melawi-clutch", name: "Melawi Clutch", category: "clutch", price: 740_000, colorway: "Charcoal & Turmeric", origin: "Melawi", colors: ["Charcoal"], photoBase: "prod_clutch_charcoal" },
  { slug: "punan-clutch", name: "Punan Clutch", category: "clutch", price: 690_000, colorway: "Terracotta", origin: "Tubu", colors: ["Terracotta"], photoBase: "prod_clutch_terracotta" },
  { slug: "barito-clutch", name: "Barito Clutch", category: "clutch", price: 650_000, colorway: "Natural Sand", origin: "Barito", colors: ["Natural Sand"], photoBase: "prod_clutch_natural" },
];

export const PRODUCTS: Product[] = SEEDS.map(({ photoBase, ...seed }) => {
  const images = seed.images ?? photoSet(photoBase, seed.name, seed.colorway);
  return { ...COPY[seed.category](seed), ...seed, images };
});

export const NEW_ARRIVAL_SLUGS = ["bunga-tote", "kelirai-sling", "utik-backpack", "kapuas-clutch"];

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getCategory(id: CategoryId): Category {
  return CATEGORIES.find((c) => c.id === id)!;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getProductsByCategory(id: CategoryId): Product[] {
  return PRODUCTS.filter((p) => p.category === id);
}

/** Size groupings used by the "Small Bag" / "Large Bag" feature cards. */
export const SIZE_COLLECTIONS: { slug: string; label: string; categories: CategoryId[] }[] = [
  { slug: "small-bags", label: "Small Bags", categories: ["sling", "clutch"] },
  { slug: "large-bags", label: "Large Bags", categories: ["tote", "backpack"] },
];

export interface ShopView {
  label: string;
  products: Product[];
  /** Sibling views shown as tabs (categories, or the size collections). */
  tabs: { label: string; slug: string }[];
  tabsLabel: string;
}

export const SHOP_SLUGS = [...CATEGORIES.map((c) => c.slug), ...SIZE_COLLECTIONS.map((c) => c.slug)];

/** Resolves /shop/[slug] to a category or a size collection. */
export function getShopView(slug: string): ShopView | undefined {
  const category = getCategoryBySlug(slug);
  if (category) {
    return {
      label: category.label,
      products: getProductsByCategory(category.id),
      tabs: CATEGORIES.map((c) => ({ label: c.label, slug: c.slug })),
      tabsLabel: "Categories",
    };
  }
  const collection = SIZE_COLLECTIONS.find((c) => c.slug === slug);
  if (collection) {
    return {
      label: collection.label,
      products: PRODUCTS.filter((p) => collection.categories.includes(p.category)),
      tabs: SIZE_COLLECTIONS.map((c) => ({ label: c.label, slug: c.slug })),
      tabsLabel: "Bag sizes",
    };
  }
  return undefined;
}

export function getNewArrivals(): Product[] {
  return NEW_ARRIVAL_SLUGS.map((slug) => getProduct(slug)!);
}

/** Same category first, then the rest of the catalogue. */
export function getRelated(product: Product, limit = 8): Product[] {
  const others = PRODUCTS.filter((p) => p.slug !== product.slug);
  const same = others.filter((p) => p.category === product.category);
  const rest = others.filter((p) => p.category !== product.category);
  return [...same, ...rest].slice(0, limit);
}

/** "Woven by Ibu Rinda · Sungai Utik community" or "Woven in Kutai Barat" */
export function creditLine(product: Product): string {
  return product.weaver
    ? `Woven by ${product.weaver} · ${product.origin} community`
    : `Woven in ${product.origin}`;
}
