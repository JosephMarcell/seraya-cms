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
        <TextInput label="Brand name" value={v.brand.name} max={40} error={err("brand.name")} hint="Used for the logo accessibility label" onChange={(x) => update((d) => void (d.brand.name = x))} />
        <Select
          label="Website language"
          value={v.brand.language}
          options={[
            { value: "en", label: "English" },
            { value: "id", label: "Indonesian" },
          ]}
          hint="The lang attribute on <html>, for SEO and screen readers"
          onChange={(x) => update((d) => void (d.brand.language = x))}
        />
      </Section>
      <Section title="Logo" description="Leave empty to use the built-in SERAYA wordmark. Transparent PNG/WebP, ~600px wide.">
        <LogoInput
          label="Primary logo"
          hint="For light backgrounds (header, mobile menu)"
          emptyLabel="Built-in wordmark"
          value={v.brand.logo}
          error={err("brand.logo.src")}
          onChange={(x) => update((d) => void (d.brand.logo = x))}
        />
        <LogoInput
          dark
          label="Light logo version"
          hint="Optional. For footer and header over hero. If empty, the primary logo is rendered in white."
          emptyLabel={v.brand.logo ? "Primary logo (white)" : "Built-in wordmark"}
          value={v.brand.logoInverse}
          error={err("brand.logoInverse.src")}
          onChange={(x) => update((d) => void (d.brand.logoInverse = x))}
        />
      </Section>
      <Section title="SEO" description="Default title and description for search engines and link previews.">
        <TextInput label="Default title (home)" value={v.seo.titleDefault} max={70} error={err("seo.titleDefault")} onChange={(x) => update((d) => void (d.seo.titleDefault = x))} />
        <TextInput
          label="Page title template"
          value={v.seo.titleTemplate}
          max={70}
          error={err("seo.titleTemplate")}
          hint="%s is replaced with the page title, e.g. “Bunga Tote — Seraya”"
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
      <Section title="Navigation menu" description="1–6 links, shown in the desktop header and mobile menu.">
        <ListEditor
          items={v.navLinks}
          min={1}
          max={6}
          addLabel="Add link"
          itemLabel={(l) => l.label || "New link"}
          create={() => ({ label: "", href: "/" })}
          onChange={(items) => update((d) => void (d.navLinks = items))}
          render={(link, set, i) => <LinkInput label="Link" value={link} errors={errs(`navLinks.${i}`)} onChange={set} />}
        />
        {err("navLinks") && <p className="text-xs text-red-600">{err("navLinks")}</p>}
      </Section>
      <Section title="Appearance">
        <Toggle label="Sticky header on scroll" checked={v.sticky} onChange={(x) => update((d) => void (d.sticky = x))} />
        <Toggle
          label="Transparent over hero"
          hint="Header blends over the hero image (white text) and turns solid when scrolled. Only when the first section is a full-bleed Hero."
          checked={v.transparentOverHero}
          onChange={(x) => update((d) => void (d.transparentOverHero = x))}
        />
        <Toggle label="Show search icon" checked={v.showSearch} onChange={(x) => update((d) => void (d.showSearch = x))} />
        <Toggle label="Show account icon (desktop)" checked={v.showAccount} onChange={(x) => update((d) => void (d.showAccount = x))} />
        <TextInput label="Mobile menu tagline" value={v.mobileTagline} max={60} error={err("mobileTagline")} onChange={(x) => update((d) => void (d.mobileTagline = x))} />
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
        <TextInput label="Short description" value={v.blurb} max={200} multiline error={err("blurb")} onChange={(x) => update((d) => void (d.blurb = x))} />
        <TextInput label="Copyright" value={v.copyright} max={100} error={err("copyright")} onChange={(x) => update((d) => void (d.copyright = x))} />
      </Section>
      <Section title="Link columns" description="Maximum 4 columns.">
        <ListEditor
          items={v.columns}
          max={4}
          addLabel="Add column"
          itemLabel={(c) => c.title || "New column"}
          create={() => ({ title: "", links: [] })}
          onChange={(items) => update((d) => void (d.columns = items))}
          render={(col, set, i) => (
            <>
              <TextInput label="Column heading" value={col.title} max={30} error={err(`columns.${i}.title`)} onChange={(title) => set({ ...col, title })} />
              <ListEditor
                items={col.links}
                max={8}
                addLabel="Add link"
                itemLabel={(l) => l.label || "New link"}
                create={() => ({ label: "", href: "" })}
                onChange={(links) => set({ ...col, links })}
                render={(link, setLink, j) => <LinkInput label="Link" value={link} hrefOptional errors={errs(`columns.${i}.links.${j}`)} onChange={setLink} />}
              />
            </>
          )}
        />
      </Section>
      <Section title="Newsletter">
        <Toggle label="Show newsletter form" checked={v.newsletter.enabled} onChange={(x) => update((d) => void (d.newsletter.enabled = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Heading" value={v.newsletter.title} max={30} error={err("newsletter.title")} onChange={(x) => update((d) => void (d.newsletter.title = x))} />
          <TextInput label="Button label" value={v.newsletter.buttonLabel} max={16} error={err("newsletter.buttonLabel")} onChange={(x) => update((d) => void (d.newsletter.buttonLabel = x))} />
        </div>
        <TextInput label="Email placeholder" value={v.newsletter.placeholder} max={40} error={err("newsletter.placeholder")} onChange={(x) => update((d) => void (d.newsletter.placeholder = x))} />
        <TextInput label="Success message" value={v.newsletter.successMessage} max={120} error={err("newsletter.successMessage")} onChange={(x) => update((d) => void (d.newsletter.successMessage = x))} />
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
      <Section title="Policies" description="Shown in the product page accordions.">
        <RichTextInput label="Care" value={v.care} max={600} error={err("care")} onChange={(x) => update((d) => void (d.care = x))} />
        <RichTextInput label="Shipping & returns" value={v.shipping} max={600} error={err("shipping")} onChange={(x) => update((d) => void (d.shipping = x))} />
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}

// ─── Product page ───────────────────────────────────────────────────────────

const ACCORDION_HINT: Record<P["product"]["accordions"][number]["key"], string> = {
  description: "Content from the product Description field",
  weave: "Content from the product Weave & weaver field",
  materials: "Content from the product Materials field",
  care: "Content from Policies › Care",
  shipping: "Content from Policies › Shipping & returns",
};

export function ProductPageForm({ initial }: { initial: P["product"] }) {
  const e = useSettings("product", initial);
  const { value: v, update, err } = e;
  return (
    <div className="flex flex-col gap-6">
      <Section title="Layout">
        <Toggle label="Show breadcrumb" checked={v.showBreadcrumb} onChange={(x) => update((d) => void (d.showBreadcrumb = x))} />
        <Toggle label="Show summary (desktop)" checked={v.showSummary} onChange={(x) => update((d) => void (d.showSummary = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Add-to-bag button label" value={v.addToBagLabel} max={24} error={err("addToBagLabel")} onChange={(x) => update((d) => void (d.addToBagLabel = x))} />
          <TextInput label="Stock note" value={v.stockNote} max={60} error={err("stockNote")} hint="Leave empty to hide" onChange={(x) => update((d) => void (d.stockNote = x))} />
        </div>
      </Section>
      <Section title="Accordions" description="Order here matches the order on the product page.">
        <ListEditor
          items={v.accordions}
          min={v.accordions.length}
          itemLabel={(a) => `${a.label}${a.enabled ? "" : " (hidden)"}`}
          onChange={(items) => update((d) => void (d.accordions = items))}
          render={(a, set, i) => (
            <>
              <TextInput label="Heading" value={a.label} max={40} hint={ACCORDION_HINT[a.key]} error={err(`accordions.${i}.label`)} onChange={(label) => set({ ...a, label })} />
              <Toggle label="Show" checked={a.enabled} onChange={(enabled) => set({ ...a, enabled })} />
            </>
          )}
        />
      </Section>
      <Section title="Related products">
        <Toggle label="Show related products" checked={v.related.enabled} onChange={(x) => update((d) => void (d.related.enabled = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Heading" value={v.related.title} max={40} error={err("related.title")} onChange={(x) => update((d) => void (d.related.title = x))} />
          <NumberInput label="Max items" min={2} max={12} value={v.related.maxItems} error={err("related.maxItems")} onChange={(x) => update((d) => void (d.related.maxItems = x ?? 4))} />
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
      <Section title="Page copy">
        <TextInput label="Overline above title" value={v.overline} max={24} error={err("overline")} onChange={(x) => update((d) => void (d.overline = x))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Categories tab label" value={v.categoriesTabLabel} max={30} error={err("categoriesTabLabel")} onChange={(x) => update((d) => void (d.categoriesTabLabel = x))} />
          <TextInput label="Collections tab label" value={v.collectionsTabLabel} max={30} error={err("collectionsTabLabel")} onChange={(x) => update((d) => void (d.collectionsTabLabel = x))} />
        </div>
      </Section>
      <Section title="Collections" description="Views at /shop/[slug] that group several categories, e.g. Small Bags.">
        <ListEditor
          items={v.collections}
          max={6}
          addLabel="Add collection"
          itemLabel={(c) => c.label || "New collection"}
          create={() => ({ slug: "", label: "", categoryIds: [] })}
          onChange={(items) => update((d) => void (d.collections = items))}
          render={(c, set, i) => (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <TextInput label="Name" value={c.label} max={30} error={err(`collections.${i}.label`)} onChange={(label) => set({ ...c, label })} />
                <TextInput label="URL slug" value={c.slug} error={err(`collections.${i}.slug`)} hint={`/shop/${c.slug || "…"}`} onChange={(slug) => set({ ...c, slug })} />
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-neutral-800">Categories</legend>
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
