import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/products/ProductForm";
import { can } from "@/lib/auth/permissions";
import { verifySession } from "@/lib/auth/session";
import { getProductForAdmin, listCategoriesForAdmin } from "@/lib/products/admin";
import type { ProductInput } from "@/lib/products/schema";

export const metadata = { title: "Edit Product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [user, product, categories] = await Promise.all([verifySession(), getProductForAdmin(id), listCategoriesForAdmin()]);
  if (!product) notFound();

  const initial: ProductInput = {
    slug: product.slug,
    name: product.name,
    categoryId: product.categoryId,
    price: product.price,
    compareAtPrice: product.compareAtPrice,
    colorway: product.colorway,
    origin: product.origin,
    weaver: product.weaver,
    colors: product.colors,
    images: product.images,
    summary: product.summary,
    description: product.description,
    weave: product.weave,
    materials: product.materials,
    status: product.status,
    isNewArrival: product.isNewArrival,
    sortOrder: product.sortOrder,
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <Link href="/admin/products" className="text-sm text-neutral-500 hover:text-neutral-900">
          ← All products
        </Link>
        {product.status === "active" && (
          <a href={`/products/${product.slug}`} target="_blank" rel="noopener" className="text-sm text-neutral-500 hover:text-neutral-900">
            View on website ↗
          </a>
        )}
      </div>
      <h1 className="mt-2 mb-6 text-xl font-semibold">{product.name}</h1>
      <ProductForm key={product.updatedAt.getTime()} id={product.id} canGoLive={can(user.role, "products.live")} initial={initial} categories={categories.map((c) => ({ id: c.id, label: c.label }))} />
    </div>
  );
}
