import Link from "next/link";
import { ProductForm } from "@/components/admin/products/ProductForm";
import { can } from "@/lib/auth/permissions";
import { verifySession } from "@/lib/auth/session";
import { listCategoriesForAdmin } from "@/lib/products/admin";
import type { ProductInput } from "@/lib/products/schema";

export const metadata = { title: "Produk baru" };

export default async function NewProductPage() {
  const [user, categories] = await Promise.all([verifySession(), listCategoriesForAdmin()]);
  const initial: ProductInput = {
    slug: "",
    name: "",
    categoryId: categories[0]?.id ?? "",
    price: 0,
    compareAtPrice: null,
    colorway: "",
    origin: "",
    weaver: null,
    colors: [],
    images: [{ src: "", alt: "" }],
    summary: "",
    description: "",
    weave: "",
    materials: "",
    status: "draft",
    isNewArrival: false,
    sortOrder: 0,
  };
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/products" className="text-sm text-neutral-500 hover:text-neutral-900">
        ← Semua produk
      </Link>
      <h1 className="mt-2 mb-6 text-xl font-semibold">Produk baru</h1>
      <ProductForm id={null} canGoLive={can(user.role, "products.live")} initial={initial} categories={categories.map((c) => ({ id: c.id, label: c.label }))} />
    </div>
  );
}
