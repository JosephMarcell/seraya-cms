import Link from "next/link";
import { notFound } from "next/navigation";
import { PlusIcon } from "@/components/icons";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductRail, RailItem } from "@/components/product/ProductRail";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { RichText } from "@/components/ui/RichText";
import { formatPrice } from "@/lib/format";
import { getCategory, getProduct, getRelated } from "@/lib/products/queries";
import { creditLine } from "@/lib/products/types";
import type { SiteSettings } from "@/lib/settings/schema";

/** Mirrors the PDP layout so the fallback does not shift when content streams in. */
export function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1440px] motion-safe:animate-pulse lg:px-12 lg:pt-6 lg:pb-24">
      <div className="mb-6 hidden h-5 w-64 rounded-sm bg-surface lg:block" />
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        <div className="aspect-[4/5] w-full bg-surface lg:col-span-7" />
        <div className="flex flex-col gap-4 px-4 py-6 lg:col-span-5 lg:px-0 lg:py-0 lg:pl-6">
          <div className="h-10 w-2/3 rounded-sm bg-surface lg:h-[54px]" />
          <div className="h-6 w-32 rounded-sm bg-surface" />
          <div className="h-5 w-56 rounded-sm bg-surface" />
          <div className="mt-2 h-11 w-full rounded-md bg-surface" />
          <div className="mt-2 h-64 w-full rounded-sm bg-surface" />
        </div>
      </div>
    </div>
  );
}

export async function ProductDetails({ slug, settings }: { slug: string; settings: SiteSettings }) {
  const product = await getProduct(slug);
  if (!product) notFound();

  const page = settings.pages.product;
  const [category, related] = await Promise.all([
    getCategory(product.category),
    page.related.enabled ? getRelated(product, page.related.maxItems) : [],
  ]);
  const bodies = {
    description: product.description,
    weave: product.weave,
    materials: product.materials,
    care: settings.global.policies.care,
    shipping: settings.global.policies.shipping,
  };
  // Order and labels come from Master Setting › Product page; empty bodies are skipped.
  const accordions = page.accordions
    .filter((a) => a.enabled && bodies[a.key])
    .map((a) => ({ title: a.label, body: bodies[a.key] }));

  return (
    <>
      <div className="mx-auto max-w-[1440px] lg:px-12 lg:pt-6 lg:pb-24">
        {page.showBreadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-6 hidden lg:block">
            <ol className="flex items-center gap-2 text-small text-muted">
              <li>
                <Link href="/" className="hover:text-ink">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              {category && (
                <>
                  <li>
                    <Link href={`/shop/${category.slug}`} className="hover:text-ink">
                      {category.label}
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                </>
              )}
              <li aria-current="page" className="text-ink">
                {product.name}
              </li>
            </ol>
          </nav>
        )}

        <div className="relative lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} headerSticky={settings.global.header.sticky} />
          </div>

          <div className="contents lg:sticky lg:top-[104px] lg:col-span-5 lg:flex lg:flex-col lg:gap-6 lg:pl-6">
            <div
              data-pdp-sticky-buy=""
              className="sticky bottom-0 z-20 flex flex-col gap-3 border-t border-line bg-canvas/95 px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-10px_28px_rgb(28_26_23/0.10)] backdrop-blur-md lg:static lg:gap-6 lg:border-t-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none"
            >
              <div className="flex flex-col gap-1 lg:gap-2">
                <h1 className="font-display text-h1-mobile text-ink lg:text-h1">{product.name}</h1>
                <span className="text-body font-medium text-ink tabular-nums">{formatPrice(product.price)}</span>
                {product.weaver ? (
                  <Link
                    href="/#weavers"
                    className="w-fit text-small-mobile text-muted underline underline-offset-4 hover:text-primary lg:text-small"
                  >
                    {creditLine(product)}
                  </Link>
                ) : (
                  <span className="text-small-mobile text-muted lg:text-small">{creditLine(product)}</span>
                )}
              </div>

              {page.showSummary && <p className="hidden text-body text-pretty text-muted lg:block">{product.summary}</p>}

              <PurchasePanel name={product.name} label={page.addToBagLabel} stockNote={page.stockNote} />
            </div>

            {accordions.length > 0 && (
              <div className="relative z-10 bg-canvas px-4 pt-2 pb-6 lg:z-auto lg:bg-transparent lg:p-0">
                <div className="divide-y divide-line border-y border-line">
                  {accordions.map((item, i) => (
                    <details key={item.title} open={i === 0} className="group">
                      <summary className="flex min-h-11 cursor-pointer items-center justify-between py-4 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                        <span className="text-h3-mobile font-medium text-ink lg:text-h3">{item.title}</span>
                        <PlusIcon
                          size={20}
                          className="text-ink transition-transform duration-250 ease-out group-open:rotate-45"
                        />
                      </summary>
                      <RichText text={item.body} className="pb-4 text-body-mobile text-pretty text-muted lg:text-body" />
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1440px] py-12 lg:px-12 lg:py-24">
          <ProductRail title={page.related.title} count={related.length}>
            {related.map((p, i) => (
              <RailItem key={p.slug} index={i} total={related.length}>
                <ProductCard product={p} />
              </RailItem>
            ))}
          </ProductRail>
        </section>
      )}
    </>
  );
}
