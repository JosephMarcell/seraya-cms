import Link from "next/link";
import type { ShopView } from "@/lib/products/types";
import { ProductCard } from "./ProductCard";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12";
const GRID_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

/** Shop header, tab switcher and a grid of product cards. */
export function ProductShowcase({ view, slug, overline }: { view: ShopView; slug: string; overline: string }) {
  const { label, products, tabs, tabsLabel } = view;
  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-12 lg:px-12 lg:pt-6 lg:pb-24">
      <nav aria-label="Breadcrumb" className="mb-6 hidden lg:block">
        <ol className="flex items-center gap-2 text-small text-muted">
          <li>
            <Link href="/" className="hover:text-ink">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {label}
          </li>
        </ol>
      </nav>

      <header className="mb-6 flex flex-col gap-2 lg:mb-8">
        {overline && <span className="text-overline font-medium uppercase text-muted">{overline}</span>}
        <div className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-h1-mobile text-ink lg:text-h1">{label}</h1>
          <span className="text-small-mobile whitespace-nowrap text-muted lg:text-small">
            {products.length} {products.length === 1 ? "product" : "products"}
          </span>
        </div>
      </header>

      <nav aria-label={tabsLabel} className="-mx-4 mb-8 lg:mx-0 lg:mb-12">
        <ul className="no-scrollbar flex gap-2 overflow-x-auto px-4 lg:px-0">
          {tabs.map((c) => {
            const active = c.slug === slug;
            return (
              <li key={c.slug} className="shrink-0">
                <Link
                  href={`/shop/${c.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-9 items-center rounded-full border px-4 text-small font-medium lg:h-10 lg:px-5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    active ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink"
                  }`}
                >
                  {c.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <ul className={GRID}>
        {products.map((product) => (
          <li key={product.slug}>
            <ProductCard product={product} stacked sizes={GRID_SIZES} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Same footprint as ProductShowcase, shown while URL data streams in. */
export function ProductShowcaseSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1440px] px-4 pt-6 pb-12 motion-safe:animate-pulse lg:px-12 lg:pb-24">
      <div className="mb-6 hidden h-5 w-40 rounded-sm bg-surface lg:block" />
      <div className="mb-6 flex flex-col gap-2 lg:mb-8">
        <div className="h-4 w-12 rounded-sm bg-surface" />
        <div className="h-[38px] w-48 rounded-sm bg-surface lg:h-[54px]" />
      </div>
      <div className="mb-8 flex gap-2 lg:mb-12">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-9 w-20 rounded-full bg-surface lg:h-10 lg:w-24" />
        ))}
      </div>
      <div className={GRID}>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] w-full bg-surface" />
            <div className="mt-3 h-5 w-3/4 rounded-sm bg-surface" />
            <div className="mt-1 h-4 w-1/2 rounded-sm bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
