import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { listProductsForAdmin } from "@/lib/products/admin";

export const metadata = { title: "Produk" };

const STATUS: Record<string, { label: string; className: string }> = {
  active: { label: "Aktif", className: "bg-emerald-50 text-emerald-700" },
  draft: { label: "Draft", className: "bg-neutral-100 text-neutral-600" },
  archived: { label: "Arsip", className: "bg-amber-50 text-amber-700" },
};

export default async function ProductsPage() {
  const products = await listProductsForAdmin();
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold">Produk</h1>
          <p className="text-sm text-neutral-500">
            {products.length} produk · perubahan produk langsung tampil di website (tanpa publish).
          </p>
        </div>
        <Link href="/admin/products/new" className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700">
          + Tambah produk
        </Link>
      </div>
      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs text-neutral-500 uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Produk</th>
              <th className="px-4 py-3 font-medium">Kategori</th>
              <th className="px-4 py-3 text-right font-medium">Harga</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-neutral-50">
                <td className="px-4 py-2">
                  <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 font-medium hover:underline">
                    <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded bg-neutral-100">
                      {p.images[0] && <Image src={p.images[0].src} alt="" fill sizes="40px" className="object-cover" />}
                    </span>
                    <span>{p.name}</span>
                  </Link>
                </td>
                <td className="px-4 py-2 text-neutral-600">{p.categoryLabel}</td>
                <td className="px-4 py-2 text-right tabular-nums">{formatPrice(p.price)}</td>
                <td className="px-4 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[p.status].className}`}>{STATUS[p.status].label}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
