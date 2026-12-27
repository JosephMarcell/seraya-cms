import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import type { ShopView } from "@/lib/products/types";
import { ProductCard } from "./ProductCard";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12";
const GRID_SIZES = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw";

const PILL_BASE =
  "inline-flex items-center justify-center rounded-full border text-small font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";
const TAB_PILL = `${PILL_BASE} h-11 px-4 lg:h-10 lg:px-5`;
const PAGE_PILL = `${PILL_BASE} h-11 min-w-11 px-3 tabular-nums lg:h-10 lg:min-w-10`;
const ICON_PILL = `${PILL_BASE} h-11 w-11 lg:h-10 lg:w-10`;
const PILL_ACTIVE = "border-ink bg-ink text-canvas";
const PILL_IDLE = "border-line text-ink hover:border-ink";
const PILL_DISABLED = "cursor-not-allowed border-line text-ink opacity-40";

export const PAGE_SIZE = 12;

/** Page count for a list of `total` products; always at least 1. */
export const pageCount = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE));

/** Reads `?page=`; a missing value is page 1, anything invalid or past the end is null (404). */
export function resolvePage(raw: string | string[] | undefined, total: number): number | null {
  if (raw === undefined) return 1;
  const page = typeof raw === "string" && /^[1-9]\d*$/.test(raw) ? Number(raw) : NaN;
  return Number.isSafeInteger(page) && page >= 1 && page <= pageCount(total) ? page : null;
}

/** Compact page list (`1`, `…`, `page-1..page+1`, `…`, `pages`) when `pages > 7`. */
function paginationItems(page: number, pages: number): (number | "ellipsis")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);

  const items: (number | "ellipsis")[] = [1];
  const left = page <= 3 ? 2 : page >= pages - 2 ? pages - 3 : page - 1;
  const right = page <= 3 ? 4 : page >= pages - 2 ? pages - 1 : page + 1;

  if (left > 3) items.push("ellipsis");
  else if (left === 3) items.push(2);

  for (let n = left; n <= right; n++) items.push(n);

  if (right < pages - 2) items.push("ellipsis");
  else if (right === pages - 2) items.push(pages - 1);

  items.push(pages);
  return items;
}

/**
 * Shop header, tab switcher and a grid of product cards. With `pagination`, the
 * grid shows one page of PAGE_SIZE products and links to the others via `?page=`.
 */
export function ProductShowcase({
  view,
  slug,
  overline,
  pagination,
  hrefPrefix = "",
}: {
  view: ShopView;
  slug: string;
  overline: string;
  pagination?: { page: number; basePath: string };
  hrefPrefix?: string;
}) {
  const { label, tabs, tabsLabel } = view;
  const total = view.products.length;
  const pages = pageCount(total);
  const start = pagination ? (pagination.page - 1) * PAGE_SIZE : 0;
  const products = pagination ? view.products.slice(start, start + PAGE_SIZE) : view.products;
  const rangeStart = start + 1;
  const rangeEnd = start + products.length;
  const countSummary =
    pagination && pages > 1 && total > 0
      ? `Showing ${rangeStart === rangeEnd ? rangeStart : `${rangeStart}–${rangeEnd}`} of ${total} products`
      : `${total} ${total === 1 ? "product" : "products"}`;
  const shopHref = `${hrefPrefix}/shop`;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-6 pb-12 lg:px-12 lg:pt-6 lg:pb-24">
      <nav aria-label="Breadcrumb" className="mb-6 hidden lg:block">
        <ol className="flex items-center gap-2 text-small text-muted">
          <li>
            <Link href={hrefPrefix || "/"} className="hover:text-ink">
              Home
            </Link>
          </li>
          {slug !== "" && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={shopHref} className="hover:text-ink">
                  Shop
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            {label}
          </li>
        </ol>
      </nav>

      <header className="mb-6 flex flex-col gap-2 lg:mb-8">
        {overline && <span className="text-overline font-medium uppercase text-muted">{overline}</span>}
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h1 className="font-display text-h1-mobile text-ink lg:text-h1">{label}</h1>
          <span className="text-small-mobile whitespace-nowrap text-muted tabular-nums lg:text-small">{countSummary}</span>
        </div>
      </header>

      <nav aria-label={tabsLabel} className="-mx-4 mb-8 lg:mx-0 lg:mb-12">
        <ul className="no-scrollbar -my-1 flex gap-2 overflow-x-auto px-4 py-1 lg:-mx-1 lg:px-1">
          {tabs.map((c) => {
            const active = c.slug === slug;
            return (
              <li key={c.slug} className="shrink-0">
                <Link
                  href={c.slug ? `${hrefPrefix}/shop/${c.slug}` : shopHref}
                  aria-current={active ? "page" : undefined}
                  className={`${TAB_PILL} ${active ? PILL_ACTIVE : PILL_IDLE}`}
                >
                  {c.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {total === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-sm border border-line bg-surface/50 px-6 py-16 text-center">
          <p className="font-display text-h3-mobile text-ink lg:text-h3">No products yet</p>
          <p className="mt-2 max-w-md text-small text-muted">
            {slug !== ""
              ? "There are currently no active pieces in this collection."
              : "Our weavers are finishing new pieces. Please check back soon."}
          </p>
          {slug !== "" && (
            <Link
              href={shopHref}
              className="mt-6 inline-flex h-11 items-center justify-center bg-ink px-6 text-small font-medium text-canvas transition-colors duration-150 hover:bg-primary hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
            >
              Browse all products
            </Link>
          )}
        </div>
      ) : (
        <ul className={GRID}>
          {products.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} stacked sizes={GRID_SIZES} hrefPrefix={hrefPrefix} />
            </li>
          ))}
        </ul>
      )}

      {pagination && <Pagination page={pagination.page} pages={pages} basePath={pagination.basePath} />}
    </div>
  );
}

function Pagination({ page, pages, basePath }: { page: number; pages: number; basePath: string }) {
  if (pages <= 1) return null;
  const href = (n: number) => (n === 1 ? basePath : `${basePath}?page=${n}`);
  const items = paginationItems(page, pages);

  return (
    <nav aria-label="Pagination" className="mt-12 flex justify-center lg:mt-16">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          {page > 1 ? (
            <Link href={href(page - 1)} rel="prev" aria-label="Previous page" className={`${ICON_PILL} ${PILL_IDLE}`}>
              <ChevronLeftIcon size={18} />
            </Link>
          ) : (
            <button type="button" disabled aria-label="Previous page" className={`${ICON_PILL} ${PILL_DISABLED}`}>
              <ChevronLeftIcon size={18} />
            </button>
          )}
        </li>
        {items.map((item, i) =>
          item === "ellipsis" ? (
            <li
              key={`ellipsis-${i}`}
              aria-hidden="true"
              className="inline-flex h-11 min-w-8 items-center justify-center text-small text-muted lg:h-10"
            >
              …
            </li>
          ) : item === page ? (
            <li key={item}>
              <span aria-current="page" className={`${PAGE_PILL} ${PILL_ACTIVE}`}>
                {item}
              </span>
            </li>
          ) : (
            <li key={item}>
              <Link href={href(item)} aria-label={`Page ${item}`} className={`${PAGE_PILL} ${PILL_IDLE}`}>
                {item}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < pages ? (
            <Link href={href(page + 1)} rel="next" aria-label="Next page" className={`${ICON_PILL} ${PILL_IDLE}`}>
              <ChevronRightIcon size={18} />
            </Link>
          ) : (
            <button type="button" disabled aria-label="Next page" className={`${ICON_PILL} ${PILL_DISABLED}`}>
              <ChevronRightIcon size={18} />
            </button>
          )}
        </li>
      </ul>
    </nav>
  );
}

/** Same footprint as ProductShowcase, shown while URL data streams in. */
export function ProductShowcaseSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1440px] px-4 pt-6 pb-12 motion-safe:animate-pulse lg:px-12 lg:pb-24">
      <div className="mb-6 hidden h-5 w-40 rounded-sm bg-surface lg:block" />
      <div className="mb-6 flex flex-col gap-2 lg:mb-8">
        <div className="h-4 w-12 rounded-sm bg-surface" />
        <div className="flex items-baseline justify-between gap-4">
          <div className="h-[38px] w-48 rounded-sm bg-surface lg:h-[54px]" />
          <div className="h-4 w-24 rounded-sm bg-surface lg:h-5" />
        </div>
      </div>
      <div className="-mx-4 mb-8 flex gap-2 overflow-hidden px-4 lg:mx-0 lg:mb-12 lg:px-0">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-11 w-20 shrink-0 rounded-full bg-surface lg:h-10 lg:w-24" />
        ))}
      </div>
      <div className={GRID}>
        {Array.from({ length: PAGE_SIZE }, (_, i) => (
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
