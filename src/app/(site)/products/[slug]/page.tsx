import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetails, ProductSkeleton } from "@/components/product/ProductDetails";
import { getActiveProducts, getProduct } from "@/lib/products/queries";
import { getSettings } from "@/lib/settings/queries";

export async function generateStaticParams() {
  const products = await getActiveProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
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
      <PublishedProduct params={params} />
    </Suspense>
  );
}

async function PublishedProduct({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const [{ slug }, settings] = await Promise.all([params, getSettings()]);
  return <ProductDetails slug={slug} settings={settings} />;
}
