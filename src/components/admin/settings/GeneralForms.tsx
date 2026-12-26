"use client";

import type { SettingsGroup, SiteSettings } from "@/lib/settings/schema";
import { LinkInput, NumberInput, Section, Select, TextInput, Toggle } from "../fields";
import { LogoInput } from "../ImageInput";
import { ListEditor } from "../ListEditor";
import { RichTextInput } from "../RichTextInput";
import { AutosaveBar, useSettingsDraft } from "./useSettingsDraft";

type G = SiteSettings["global"];
type P = SiteSettings["pages"];

function useSettings<T>(group: SettingsGroup, initial: T) {
  return useSettingsDraft(group, initial);
}

// ─── Brand & SEO ────────────────────────────────────────────────────────────

export function BrandForm({ initial }: { initial: { brand: G["brand"]; seo: G["seo"] } }) {
  const e = useSettings("brand", initial);
  const { value: v, update, err } = e;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Brand">
        <TextInput label="Nama brand" value={v.brand.name} max={40} error={err("brand.name")} hint="Dipakai di label aksesibilitas logo" onChange={(x) => update((d) => void (d.brand.name = x))} />
        <Select
          label="Bahasa website"
          value={v.brand.language}
          options={[
            { value: "en", label: "English" },
            { value: "id", label: "Bahasa Indonesia" },
          ]}
          hint="Atribut lang di <html>, untuk SEO dan pembaca layar"
          onChange={(x) => update((d) => void (d.brand.language = x))}
        />
      </Section>
      <Section title="Logo" description="Kosongkan untuk memakai wordmark SERAYA bawaan. PNG/WebP transparan, lebar ±600px.">
        <LogoInput
          label="Logo utama"
          hint="Untuk background terang (header, menu mobile)"
          emptyLabel="Wordmark bawaan"
          value={v.brand.logo}
          error={err("brand.logo.src")}
          onChange={(x) => update((d) => void (d.brand.logo = x))}
        />
        <LogoInput
          dark
          label="Logo versi terang"
          hint="Opsional. Untuk footer dan header di atas hero. Jika kosong, logo utama dibuat putih."
          emptyLabel={v.brand.logo ? "Logo utama (putih)" : "Wordmark bawaan"}
          value={v.brand.logoInverse}
          error={err("brand.logoInverse.src")}
          onChange={(x) => update((d) => void (d.brand.logoInverse = x))}
        />
      </Section>
      <Section title="SEO" description="Judul dan deskripsi default untuk mesin pencari dan preview link.">
        <TextInput label="Judul default (home)" value={v.seo.titleDefault} max={70} error={err("seo.titleDefault")} onChange={(x) => update((d) => void (d.seo.titleDefault = x))} />
        <TextInput
          label="Template judul halaman"
          value={v.seo.titleTemplate}
          max={70}
          error={err("seo.titleTemplate")}
          hint="%s diganti nama halaman, mis. “Bunga Tote — Seraya”"
          onChange={(x) => update((d) => void (d.seo.titleTemplate = x))}
        />
        <TextInput label="Meta description" value={v.seo.description} max={160} multiline error={err("seo.description")} onChange={(x) => update((d) => void (d.seo.description = x))} />
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}

// ─── Header ─────────────────────────────────────────────────────────────────

export function HeaderForm({ initial }: { initial: G["header"] }) {
  const e = useSettings("header", initial);
  const { value: v, update, err, errs } = e;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Menu navigasi" description="1–6 link, tampil di header desktop dan menu mobile.">
        <ListEditor
          items={v.navLinks}
          min={1}
          max={6}
          addLabel="Tambah link"
          itemLabel={(l) => l.label || "Link baru"}
          create={() => ({ label: "", href: "/" })}
          onChange={(items) => update((d) => void (d.navLinks = items))}
          render={(link, set, i) => <LinkInput label="Link" value={link} errors={errs(`navLinks.${i}`)} onChange={set} />}
        />
        {err("navLinks") && <p className="text-xs text-red-600">{err("navLinks")}</p>}
      </Section>
      <Section title="Tampilan">
        <Toggle label="Header menempel saat scroll" checked={v.sticky} onChange={(x) => update((d) => void (d.sticky = x))} />
        <Toggle
          label="Transparan di atas hero"
          hint="Header menyatu dengan gambar hero (teks putih), lalu jadi solid saat di-scroll. Hanya jika section pertama adalah Hero full-bleed."
          checked={v.transparentOverHero}
          onChange={(x) => update((d) => void (d.transparentOverHero = x))}
        />
        <Toggle label="Tampilkan ikon pencarian" checked={v.showSearch} onChange={(x) => update((d) => void (d.showSearch = x))} />
        <Toggle label="Tampilkan ikon akun (desktop)" checked={v.showAccount} onChange={(x) => update((d) => void (d.showAccount = x))} />
        <TextInput label="Tagline menu mobile" value={v.mobileTagline} max={60} error={err("mobileTagline")} onChange={(x) => update((d) => void (d.mobileTagline = x))} />
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}

// ─── Footer ─────────────────────────────────────────────────────────────────

export function FooterForm({ initial }: { initial: G["footer"] }) {
  const e = useSettings("footer", initial);
  const { value: v, update, err, errs } = e;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Brand">
        <TextInput label="Deskripsi singkat" value={v.blurb} max={200} multiline error={err("blurb")} onChange={(x) => update((d) => void (d.blurb = x))} />
        <TextInput label="Copyright" value={v.copyright} max={100} error={err("copyright")} onChange={(x) => update((d) => void (d.copyright = x))} />
      </Section>
      <Section title="Kolom link" description="Maksimal 4 kolom.">
        <ListEditor
          items={v.columns}
          max={4}
          addLabel="Tambah kolom"
          itemLabel={(c) => c.title || "Kolom baru"}
          create={() => ({ title: "", links: [] })}
          onChange={(items) => update((d) => void (d.columns = items))}
          render={(col, set, i) => (
            <>
              <TextInput label="Judul kolom" value={col.title} max={30} error={err(`columns.${i}.title`)} onChange={(title) => set({ ...col, title })} />
              <ListEditor
                items={col.links}
                max={8}
                addLabel="Tambah link"
                itemLabel={(l) => l.label || "Link baru"}
                create={() => ({ label: "", href: "" })}
                onChange={(links) => set({ ...col, links })}
                render={(link, setLink, j) => <LinkInput label="Link" value={link} hrefOptional errors={errs(`columns.${i}.links.${j}`)} onChange={setLink} />}
              />
            </>
          )}
        />
      </Section>
      <Section title="Newsletter">
        <Toggle label="Tampilkan form newsletter" checked={v.newsletter.enabled} onChange={(x) => update((d) => void (d.newsletter.enabled = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Judul" value={v.newsletter.title} max={30} error={err("newsletter.title")} onChange={(x) => update((d) => void (d.newsletter.title = x))} />
          <TextInput label="Teks tombol" value={v.newsletter.buttonLabel} max={16} error={err("newsletter.buttonLabel")} onChange={(x) => update((d) => void (d.newsletter.buttonLabel = x))} />
        </div>
        <TextInput label="Placeholder email" value={v.newsletter.placeholder} max={40} error={err("newsletter.placeholder")} onChange={(x) => update((d) => void (d.newsletter.placeholder = x))} />
        <TextInput label="Pesan sukses" value={v.newsletter.successMessage} max={120} error={err("newsletter.successMessage")} onChange={(x) => update((d) => void (d.newsletter.successMessage = x))} />
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}

// ─── Policies ───────────────────────────────────────────────────────────────

export function PoliciesForm({ initial }: { initial: G["policies"] }) {
  const e = useSettings("policies", initial);
  const { value: v, update, err } = e;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Kebijakan" description="Tampil di accordion halaman produk.">
        <RichTextInput label="Perawatan (Care)" value={v.care} max={600} error={err("care")} onChange={(x) => update((d) => void (d.care = x))} />
        <RichTextInput label="Pengiriman & retur" value={v.shipping} max={600} error={err("shipping")} onChange={(x) => update((d) => void (d.shipping = x))} />
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}

// ─── Product page ───────────────────────────────────────────────────────────

const ACCORDION_HINT: Record<P["product"]["accordions"][number]["key"], string> = {
  description: "Isi dari field Deskripsi produk",
  weave: "Isi dari field Tenun & penenun produk",
  materials: "Isi dari field Material produk",
  care: "Isi dari Kebijakan › Perawatan",
  shipping: "Isi dari Kebijakan › Pengiriman",
};

export function ProductPageForm({ initial }: { initial: P["product"] }) {
  const e = useSettings("product", initial);
  const { value: v, update, err } = e;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Layout">
        <Toggle label="Tampilkan breadcrumb" checked={v.showBreadcrumb} onChange={(x) => update((d) => void (d.showBreadcrumb = x))} />
        <Toggle label="Tampilkan ringkasan (desktop)" checked={v.showSummary} onChange={(x) => update((d) => void (d.showSummary = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Teks tombol beli" value={v.addToBagLabel} max={24} error={err("addToBagLabel")} onChange={(x) => update((d) => void (d.addToBagLabel = x))} />
          <TextInput label="Catatan stok" value={v.stockNote} max={60} error={err("stockNote")} hint="Kosongkan untuk menyembunyikan" onChange={(x) => update((d) => void (d.stockNote = x))} />
        </div>
      </Section>
      <Section title="Accordion" description="Urutan di sini = urutan di halaman produk.">
        <ListEditor
          items={v.accordions}
          min={v.accordions.length}
          itemLabel={(a) => `${a.label}${a.enabled ? "" : " (disembunyikan)"}`}
          onChange={(items) => update((d) => void (d.accordions = items))}
          render={(a, set, i) => (
            <>
              <TextInput label="Judul" value={a.label} max={40} hint={ACCORDION_HINT[a.key]} error={err(`accordions.${i}.label`)} onChange={(label) => set({ ...a, label })} />
              <Toggle label="Tampilkan" checked={a.enabled} onChange={(enabled) => set({ ...a, enabled })} />
            </>
          )}
        />
      </Section>
      <Section title="Produk terkait">
        <Toggle label="Tampilkan produk terkait" checked={v.related.enabled} onChange={(x) => update((d) => void (d.related.enabled = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Judul" value={v.related.title} max={40} error={err("related.title")} onChange={(x) => update((d) => void (d.related.title = x))} />
          <NumberInput label="Jumlah maksimal" min={2} max={12} value={v.related.maxItems} error={err("related.maxItems")} onChange={(x) => update((d) => void (d.related.maxItems = x ?? 4))} />
        </div>
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}

// ─── Shop page ──────────────────────────────────────────────────────────────

export function ShopPageForm({ initial, categories }: { initial: P["shop"]; categories: { id: string; label: string }[] }) {
  const e = useSettings("shop", initial);
  const { value: v, update, err } = e;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Teks halaman">
        <TextInput label="Overline di atas judul" value={v.overline} max={24} error={err("overline")} onChange={(x) => update((d) => void (d.overline = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Label tab kategori" value={v.categoriesTabLabel} max={30} error={err("categoriesTabLabel")} onChange={(x) => update((d) => void (d.categoriesTabLabel = x))} />
          <TextInput label="Label tab koleksi" value={v.collectionsTabLabel} max={30} error={err("collectionsTabLabel")} onChange={(x) => update((d) => void (d.collectionsTabLabel = x))} />
        </div>
      </Section>
      <Section title="Koleksi" description="Halaman /shop/[slug] yang menggabungkan beberapa kategori, mis. Small Bags.">
        <ListEditor
          items={v.collections}
          max={6}
          addLabel="Tambah koleksi"
          itemLabel={(c) => c.label || "Koleksi baru"}
          create={() => ({ slug: "", label: "", categoryIds: [] })}
          onChange={(items) => update((d) => void (d.collections = items))}
          render={(c, set, i) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Nama" value={c.label} max={30} error={err(`collections.${i}.label`)} onChange={(label) => set({ ...c, label })} />
                <TextInput label="Slug URL" value={c.slug} error={err(`collections.${i}.slug`)} hint={`/shop/${c.slug || "…"}`} onChange={(slug) => set({ ...c, slug })} />
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-neutral-800">Kategori</legend>
                <div className="flex flex-wrap gap-3">
                  {categories.map((cat) => (
                    <label key={cat.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={c.categoryIds.includes(cat.id)}
                        onChange={(ev) =>
                          set({ ...c, categoryIds: ev.target.checked ? [...c.categoryIds, cat.id] : c.categoryIds.filter((x) => x !== cat.id) })
                        }
                      />
                      {cat.label}
                    </label>
                  ))}
                </div>
                {err(`collections.${i}.categoryIds`) && <p className="mt-1 text-xs text-red-600">{err(`collections.${i}.categoryIds`)}</p>}
              </fieldset>
            </>
          )}
        />
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}
