import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductShowcase, ProductShowcaseSkeleton } from "@/components/product/ProductShowcase";
import { getShopSlugs, getShopView } from "@/lib/products/queries";
import { getSettings } from "@/lib/settings/queries";

export async function generateStaticParams() {
  return (await getShopSlugs()).map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const view = await getShopView((await params).category);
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
  const [view, settings] = await Promise.all([getShopView(slug), getSettings()]);
  if (!view) notFound();
  return <ProductShowcase view={view} slug={slug} overline={settings.pages.shop.overline} />;
}
