export interface ProductImage {
  src: string;
  alt: string;
  focalPoint?: { x: number; y: number };
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Category id, e.g. "tote". */
  category: string;
  price: number;
  compareAtPrice: number | null;
  /** Colorway caption, e.g. "Charcoal & Turmeric". */
  colorway: string;
  /** Place the weave comes from, e.g. "Sungai Utik". */
  origin: string;
  /** Named weaver, only when one is credited. */
  weaver: string | null;
  colors: string[];
  /** Ordered gallery. Index 0 is the main studio shot, index 1 is the hover image. */
  images: ProductImage[];
  summary: string;
  description: string;
  weave: string;
  materials: string;
}

export interface Category {
  id: string;
  label: string;
  image: ProductImage;
  /** URL segment for /shop/[slug]. */
  slug: string;
}

export interface ShopView {
  label: string;
  products: Product[];
  /** Sibling views shown as tabs (categories, or the collections). */
  tabs: { label: string; slug: string }[];
  tabsLabel: string;
}

/** "Woven by Ibu Rinda · Sungai Utik community" or "Woven in Kutai Barat" */
export function creditLine(product: Pick<Product, "weaver" | "origin">): string {
  return product.weaver ? `Woven by ${product.weaver} · ${product.origin} community` : `Woven in ${product.origin}`;
}
