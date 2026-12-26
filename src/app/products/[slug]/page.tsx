import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PlusIcon } from "@/components/icons";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductRail, RailItem } from "@/components/product/ProductRail";
import { PurchasePanel } from "@/components/product/PurchasePanel";
import { PRODUCTS, POLICIES, creditLine, getCategory, getProduct, getRelated } from "@/data/products";
import { formatPrice } from "@/lib/format";

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.summary,
  };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  // params is URL data: read it inside Suspense so the shared App Shell stays instant.
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

/** Mirrors the PDP layout so the fallback does not shift when content streams in. */
function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[1440px] motion-safe:animate-pulse lg:px-12 lg:pt-6 lg:pb-24">
      <div className="mb-6 hidden h-5 w-64 rounded-sm bg-sand lg:block" />
      <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
        <div className="aspect-[4/5] w-full bg-sand lg:col-span-7" />
        <div className="flex flex-col gap-4 px-4 py-6 lg:col-span-5 lg:px-0 lg:py-0 lg:pl-6">
          <div className="h-10 w-2/3 rounded-sm bg-sand lg:h-[54px]" />
          <div className="h-6 w-32 rounded-sm bg-sand" />
          <div className="h-5 w-56 rounded-sm bg-sand" />
          <div className="mt-2 h-11 w-full rounded-md bg-sand" />
          <div className="mt-2 h-64 w-full rounded-sm bg-sand" />
        </div>
      </div>
    </div>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const category = getCategory(product.category);
  const related = getRelated(product);
  const accordions = [
    { title: "Description", body: product.description },
    { title: "The Weave & Weaver", body: product.weave },
    { title: "Materials & Dimensions", body: product.materials },
    { title: "Care", body: POLICIES.care },
    { title: "Shipping & Returns", body: POLICIES.shipping },
  ];

  return (
    <>
      <div className="mx-auto max-w-[1440px] lg:px-12 lg:pt-6 lg:pb-24">
        <nav aria-label="Breadcrumb" className="mb-6 hidden lg:block">
          <ol className="flex items-center gap-2 text-small text-stone">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/shop/${category.slug}`} className="hover:text-ink">
                {category.label}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} />
          </div>

          <div className="flex flex-col gap-6 px-4 py-6 lg:sticky lg:top-[104px] lg:col-span-5 lg:px-0 lg:py-0 lg:pl-6">
            <div className="flex flex-col gap-2">
              <h1 className="font-display text-h1-mobile text-ink lg:text-h1">{product.name}</h1>
              <span className="text-body font-medium text-ink tabular-nums">{formatPrice(product.price)}</span>
              {product.weaver ? (
                <Link
                  href="/#weavers"
                  className="w-fit text-small-mobile text-stone underline underline-offset-4 hover:text-terracotta lg:text-small"
                >
                  {creditLine(product)}
                </Link>
              ) : (
                <span className="text-small-mobile text-stone lg:text-small">{creditLine(product)}</span>
              )}
            </div>

            <p className="hidden text-body text-pretty text-stone lg:block">{product.summary}</p>

            <PurchasePanel name={product.name} />

            <div className="divide-y divide-line border-y border-line">
              {accordions.map((item, i) => (
                <details key={item.title} open={i === 0} className="group">
                  <summary className="flex min-h-11 cursor-pointer items-center justify-between py-4 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-turmeric">
                    <span className="text-h3-mobile font-medium text-ink lg:text-h3">{item.title}</span>
                    <PlusIcon size={20} className="text-ink transition-transform duration-250 ease-out group-open:rotate-45" />
                  </summary>
                  <p className="pb-4 text-body-mobile text-pretty text-stone lg:text-body">{item.body}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-[1440px] py-12 lg:px-12 lg:py-24">
        <ProductRail title="You may also like" count={related.length}>
          {related.map((p, i) => (
            <RailItem key={p.slug} index={i} total={related.length}>
              <ProductCard product={p} />
            </RailItem>
          ))}
        </ProductRail>
      </section>
    </>
  );
}
