import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ProductShowcase, ProductShowcaseSkeleton, resolvePage } from "@/components/product/ProductShowcase";
import { getShopAllView } from "@/lib/products/queries";
import { getAdminSettings } from "@/lib/settings/admin";

export const metadata: Metadata = {
  title: "All Products",
};

export default function PreviewShopAllPage({ searchParams }: PageProps<"/preview/shop">) {
  return (
    <Suspense fallback={<ProductShowcaseSkeleton />}>
      <PreviewShopAll searchParams={searchParams} />
    </Suspense>
  );
}

async function PreviewShopAll({ searchParams }: Pick<PageProps<"/preview/shop">, "searchParams">) {
  const query = await searchParams;
  if (query.page === "1") redirect("/preview/shop");

  const { working } = await getAdminSettings();
  const view = await getShopAllView(working);
  const page = resolvePage(query.page, view.products.length);
  if (page === null) notFound();
  return (
    <ProductShowcase
      view={view}
      slug=""
      overline={working.pages.shop.overline}
      pagination={{ page, basePath: "/preview/shop" }}
      hrefPrefix="/preview"
    />
  );
}
