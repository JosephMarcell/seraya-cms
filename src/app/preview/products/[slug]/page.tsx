import { Suspense } from "react";
import { ProductDetails, ProductSkeleton } from "@/components/product/ProductDetails";
import { getAdminSettings } from "@/lib/settings/admin";

export default function PreviewProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <PreviewProduct params={params} />
    </Suspense>
  );
}

async function PreviewProduct({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, { working }] = await Promise.all([params, getAdminSettings()]);
  return <ProductDetails slug={slug} settings={working} />;
}
