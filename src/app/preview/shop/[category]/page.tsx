import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductShowcase, ProductShowcaseSkeleton } from "@/components/product/ProductShowcase";
import { getShopView } from "@/lib/products/queries";
import { getAdminSettings } from "@/lib/settings/admin";

export default function PreviewShopPage({ params }: { params: Promise<{ category: string }> }) {
  return (
    <Suspense fallback={<ProductShowcaseSkeleton />}>
      <PreviewShop params={params} />
    </Suspense>
  );
}

async function PreviewShop({ params }: { params: Promise<{ category: string }> }) {
  const [{ category: slug }, { working }] = await Promise.all([params, getAdminSettings()]);
  const view = await getShopView(slug, working);
  if (!view) notFound();
  return <ProductShowcase view={view} slug={slug} overline={working.pages.shop.overline} />;
}
