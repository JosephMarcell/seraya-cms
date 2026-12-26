import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductShowcase, ProductShowcaseSkeleton } from "@/components/product/ProductShowcase";
import { SHOP_SLUGS, getShopView } from "@/data/products";

export function generateStaticParams() {
  return SHOP_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const view = getShopView((await params).category);
  if (!view) return {};
  return {
    title: view.label,
    description: `Hand-woven ${view.label.toLowerCase()} from the Borneo interior.`,
  };
}

export default function ShopPage({ params }: PageProps<"/shop/[category]">) {
  // params is URL data: read it inside Suspense so the shared App Shell stays instant.
  return (
    <Suspense fallback={<ProductShowcaseSkeleton />}>
      <ShopShowcase params={params} />
    </Suspense>
  );
}

async function ShopShowcase({ params }: Pick<PageProps<"/shop/[category]">, "params">) {
  const { category: slug } = await params;
  const view = getShopView(slug);
  if (!view) notFound();
  return <ProductShowcase view={view} slug={slug} />;
}
