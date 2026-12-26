"use client";

import { useTransition } from "react";
import { deleteProduct, saveProduct } from "@/lib/products/actions";
import type { ProductInput } from "@/lib/products/schema";
import { NumberInput, Section, Select, TextInput, Toggle } from "../fields";
import { ImageInput } from "../ImageInput";
import { ListEditor } from "../ListEditor";
import { RichTextInput } from "../RichTextInput";
import { SaveBar, useEditor, useToast } from "../useEditor";

const toSlug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export function ProductForm({
  id,
  initial,
  categories,
  canGoLive,
}: {
  id: string | null;
  initial: ProductInput;
  categories: { id: string; label: string }[];
  /** Admins only: product saves go live immediately, so editors work on non-active products. */
  canGoLive: boolean;
}) {
  // The comma input keeps empty entries while typing; drop them on save.
  const e = useEditor(initial, (v) => saveProduct(id, { ...v, colors: v.colors.filter(Boolean) }));
  const { value: v, update, err, errs } = e;
  const [deleting, startDelete] = useTransition();
  const notify = useToast();

  const lockedLive = !canGoLive && initial.status === "active" && id !== null;

  return (
    <div className="flex flex-col gap-6">
      {lockedLive && (
        <p className="rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Produk ini sedang aktif di website. Perubahan langsung tampil ke pengunjung, jadi hanya admin yang bisa menyimpannya.
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-6">
          <Section title="Informasi">
            <TextInput
              label="Nama produk"
              value={v.name}
              max={80}
              error={err("name")}
              onChange={(name) =>
                update((d) => {
                  // Keep the slug in sync for new products until it is edited by hand.
                  if (!id && d.slug === toSlug(d.name)) d.slug = toSlug(name);
                  d.name = name;
                })
              }
            />
            <TextInput label="Slug URL" value={v.slug} max={80} error={err("slug")} hint={`/products/${v.slug || "…"}`} onChange={(slug) => update((d) => void (d.slug = slug))} />
            <TextInput label="Ringkasan" value={v.summary} max={300} multiline error={err("summary")} hint="Tampil di bawah harga (desktop)" onChange={(x) => update((d) => void (d.summary = x))} />
            <RichTextInput label="Deskripsi" value={v.description} max={1000} error={err("description")} onChange={(x) => update((d) => void (d.description = x))} />
            <RichTextInput label="Tenun & penenun" value={v.weave} max={1000} error={err("weave")} onChange={(x) => update((d) => void (d.weave = x))} />
            <RichTextInput label="Material & dimensi" value={v.materials} max={500} rows={3} error={err("materials")} onChange={(x) => update((d) => void (d.materials = x))} />
          </Section>

          <Section title="Gambar" description="Gambar pertama = foto utama, gambar kedua = foto saat hover. Rasio 4:5.">
            <ListEditor
              items={v.images}
              min={1}
              max={12}
              addLabel="Tambah gambar"
              itemLabel={(img, i) => (i === 0 ? "Foto utama" : i === 1 ? "Foto hover" : img.alt || "Gambar")}
              create={() => ({ src: "", alt: v.name })}
              onChange={(images) => update((d) => void (d.images = images))}
              render={(img, set, i) => <ImageInput label="Gambar" value={img} errors={errs(`images.${i}`)} onChange={set} />}
            />
            {err("images") && <p className="text-xs text-red-600">{err("images")}</p>}
          </Section>

          <Section title="Asal">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Asal tenun" value={v.origin} max={60} error={err("origin")} hint="Mis. Sungai Utik" onChange={(x) => update((d) => void (d.origin = x))} />
              <TextInput
                label="Nama penenun"
                value={v.weaver ?? ""}
                max={60}
                error={err("weaver")}
                hint="Opsional"
                onChange={(x) => update((d) => void (d.weaver = x.trim() ? x : null))}
              />
              <TextInput label="Colorway" value={v.colorway} max={60} error={err("colorway")} hint="Mis. Charcoal & Turmeric" onChange={(x) => update((d) => void (d.colorway = x))} />
              <TextInput
                label="Pilihan warna"
                value={v.colors.join(", ")}
                error={err("colors")}
                hint="Pisahkan dengan koma"
                onChange={(x) => update((d) => void (d.colors = x.split(",").map((c) => c.trim())))}
              />
            </div>
          </Section>
        </div>

        <div className="flex flex-col gap-6">
          <Section title="Status">
            <Select
              label="Status"
              value={v.status}
              options={[
                ...(canGoLive || initial.status === "active" ? [{ value: "active" as const, label: "Aktif (tampil di website)" }] : []),
                { value: "draft" as const, label: "Draft (tersembunyi)" },
                { value: "archived" as const, label: "Arsip" },
              ]}
              error={err("status")}
              hint={canGoLive ? undefined : "Hanya admin yang bisa mengaktifkan produk"}
              onChange={(status) => update((d) => void (d.status = status))}
            />
            <Toggle label="Tandai New arrival" checked={v.isNewArrival} onChange={(x) => update((d) => void (d.isNewArrival = x))} />
            <NumberInput label="Urutan" min={0} value={v.sortOrder} hint="Angka kecil tampil lebih dulu" onChange={(x) => update((d) => void (d.sortOrder = x ?? 0))} />
          </Section>
          <Section title="Harga & kategori">
            <Select
              label="Kategori"
              value={v.categoryId}
              error={err("categoryId")}
              options={[{ value: "", label: "Pilih…" }, ...categories.map((c) => ({ value: c.id, label: c.label }))]}
              onChange={(categoryId) => update((d) => void (d.categoryId = categoryId))}
            />
            <NumberInput label="Harga (Rp)" min={0} value={v.price} error={err("price")} onChange={(x) => update((d) => void (d.price = x ?? 0))} />
            <NumberInput
              label="Harga coret (Rp)"
              min={0}
              nullable
              value={v.compareAtPrice}
              error={err("compareAtPrice")}
              hint="Opsional, untuk diskon"
              onChange={(x) => update((d) => void (d.compareAtPrice = x))}
            />
          </Section>
          {id && canGoLive && (
            <Section title="Zona berbahaya">
              <p className="text-sm text-neutral-500">Lebih aman pilih status Arsip. Hapus permanen tidak bisa dibatalkan.</p>
              <button
                type="button"
                disabled={deleting}
                onClick={() => {
                  if (!confirm(`Hapus permanen “${initial.name}”?`)) return;
                  startDelete(async () => {
                    const result = await deleteProduct(id);
                    if (result && !result.ok) notify("error", result.message);
                  });
                }}
                className="w-fit rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Hapus produk
              </button>
            </Section>
          )}
        </div>
      </div>
      <SaveBar
        dirty={(e.dirty || !id) && !lockedLive}
        pending={e.pending}
        onSave={e.submit}
        onReset={() => e.reset()}
        errorCount={Object.keys(e.errors).length}
        saveLabel={id ? "Simpan produk" : "Buat produk"}
      />
    </div>
  );
}
