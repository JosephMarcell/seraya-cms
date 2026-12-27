import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductShowcase, ProductShowcaseSkeleton, pageCount, resolvePage } from "@/components/product/ProductShowcase";
import { getShopAllView } from "@/lib/products/queries";
import { getSettings } from "@/lib/settings/queries";

const DESCRIPTION = "Every hand-woven bag from the Borneo interior, newest arrivals first.";

export async function generateMetadata({ searchParams }: PageProps<"/shop">): Promise<Metadata> {
  const [{ page: rawPage }, view] = await Promise.all([searchParams, getShopAllView()]);
  const page = resolvePage(rawPage, view.products.length);
  if (page === null) return {};

  const pages = pageCount(view.products.length);
  const href = (n: number) => (n === 1 ? "/shop" : `/shop?page=${n}`);
  return {
    title: page > 1 ? `All Products — Page ${page}` : "All Products",
    description: DESCRIPTION,
    alternates: { canonical: href(page) },
    pagination: {
      previous: page > 1 ? href(page - 1) : undefined,
      next: page < pages ? href(page + 1) : undefined,
    },
  };
}

/** Every product, new arrivals first, paginated with `?page=`. */
export default function ShopAllPage({ searchParams }: PageProps<"/shop">) {
  // searchParams is URL data: read it inside Suspense so the shared App Shell stays instant.
  return (
    <Suspense fallback={<ProductShowcaseSkeleton />}>
      <ShopAll searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopAll({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const query = await searchParams;
  if (query.page === "1") redirect("/shop");

  const [view, settings] = await Promise.all([getShopAllView(), getSettings()]);
  const page = resolvePage(query.page, view.products.length);
  if (page === null) notFound();
  return (
    <ProductShowcase
      view={view}
      slug=""
      overline={settings.pages.shop.overline}
      pagination={{ page, basePath: "/shop" }}
    />
  );
}
