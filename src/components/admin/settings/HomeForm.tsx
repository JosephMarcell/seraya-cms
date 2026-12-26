"use client";

import Image from "next/image";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { formatPrice } from "@/lib/format";
import type { CategoryInput } from "@/lib/products/schema";
import { BLOCK_LABELS, BLOCK_ORDER, defaultBlock } from "@/lib/settings/defaults";
import type { BlockOf, BlockType, HomeBlock, SiteSettings } from "@/lib/settings/schema";
import { inputClass, LinkInput, NumberInput, Section, Segmented, Select, Slider, TextInput, Toggle } from "../fields";
import { ImageInput, MobileImageInput } from "../ImageInput";
import { CategoryEditor } from "../products/CategoryEditor";
import { RichTextInput } from "../RichTextInput";
import { usePreview } from "../preview/PreviewContext";
import { arrayMove, SortableItem, SortableList } from "../Sortable";
import { AutosaveBar, useSettingsDraft } from "./useSettingsDraft";

export type PickerProduct = { slug: string; name: string; price: number; status: "draft" | "active" | "archived"; category: string; image: string | null };
type Err = (path: string) => string | undefined;
type Errs = (prefix: string) => Record<string, string>;
type EditorProps<T extends BlockType> = { block: BlockOf<T>; set: (b: BlockOf<T>) => void; err: Err; errs: Errs };

const VARIANTS: { [T in BlockType]: { value: BlockOf<T>["variant"]; label: string }[] } = {
  hero: [
    { value: "full-bleed", label: "Full-bleed" },
    { value: "split", label: "Split" },
  ],
  categories: [
    { value: "carousel", label: "Carousel" },
    { value: "grid", label: "Grid" },
  ],
  newArrivals: [
    { value: "carousel", label: "Carousel" },
    { value: "grid", label: "Grid" },
  ],
  featureDuo: [{ value: "default", label: "Default" }],
  weaver: [
    { value: "image-left", label: "Image left" },
    { value: "image-right", label: "Image right" },
  ],
  giftCard: [
    { value: "image-right", label: "Image right" },
    { value: "image-left", label: "Image left" },
  ],
};

const ASPECTS = [
  { value: "3:4", label: "3:4" },
  { value: "4:5", label: "4:5" },
  { value: "1:1", label: "1:1" },
] as const;

export function HomeForm({
  initial,
  products,
  categories,
  canManageCategories,
}: {
  initial: SiteSettings["pages"]["home"];
  products: PickerProduct[];
  categories: CategoryInput[];
  canManageCategories: boolean;
}) {
  const e = useSettingsDraft("home", initial);
  const { value, update, err, errs } = e;
  const sections = value.sections;
  const preview = usePreview();
  const isolate = preview?.isolate;
  const minimized = preview?.minimized ?? false;
  const [selectedId, setSelectedId] = useState(sections[0]?.id);
  const index = Math.max(0, sections.findIndex((s) => s.id === selectedId));
  const selected = sections[index];
  const missing = BLOCK_ORDER.filter((t) => !sections.some((s) => s.type === t));

  // Show only the selected section in the preview.
  const activeId = selected?.id;
  const activeEnabled = selected?.enabled;
  useEffect(() => {
    isolate?.(activeId ? { id: activeId, enabled: Boolean(activeEnabled) } : { id: "", enabled: false });
  }, [isolate, activeId, activeEnabled]);
  useEffect(() => () => isolate?.(null), [isolate]);

  const move = (from: number, to: number) => update((d) => void (d.sections = arrayMove(d.sections, from, to)));
  const setBlock = (i: number) => (b: HomeBlock) => update((d) => void (d.sections[i] = b));
  const scoped = (i: number) => ({
    err: (p: string) => err(`sections.${i}.${p}`),
    errs: (p: string) => errs(`sections.${i}.${p}`),
  });
  const hasErrors = (i: number) => Object.keys(e.errors).some((k) => k.startsWith(`sections.${i}.`));

  const btn = "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 disabled:opacity-30";

  return (
    <div className="flex flex-col gap-6">
      <div className={`grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] ${minimized ? "" : "xl:grid-cols-1 2xl:grid-cols-[260px_minmax(0,1fr)]"}`}>
        <Section title="Sections" description="Drag ⠿ to reorder. Select a section to edit and preview it.">
          <div className="-mx-2 flex flex-col gap-1">
            <SortableList keys={sections.map((s) => s.id)} onMove={move}>
              {sections.map((s, i) => (
                <SortableItem
                  key={s.id}
                  id={s.id}
                  label={BLOCK_LABELS[s.type]}
                  className={`flex items-center gap-1 rounded-md bg-white px-1 py-1 ${s.id === selected?.id ? "bg-neutral-100 ring-1 ring-neutral-300" : "hover:bg-neutral-50"}`}
                >
                  {(handle) => (
                    <>
                      {handle}
                      <button
                        type="button"
                        aria-current={s.id === selected?.id ? "true" : undefined}
                        onClick={() => setSelectedId(s.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 py-1 text-left text-sm"
                      >
                        <span className="w-4 text-xs text-neutral-400 tabular-nums">{i + 1}</span>
                        <span className={`truncate ${s.enabled ? "text-neutral-900" : "text-neutral-400 line-through"}`}>{BLOCK_LABELS[s.type]}</span>
                        {hasErrors(i) && <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" aria-label="Has error" />}
                      </button>
                      <button
                        type="button"
                        className={btn}
                        aria-label={s.enabled ? `Hide ${BLOCK_LABELS[s.type]}` : `Show ${BLOCK_LABELS[s.type]}`}
                        title={s.enabled ? "Hide" : "Show"}
                        onClick={() => update((d) => void (d.sections[i].enabled = !s.enabled))}
                      >
                        {s.enabled ? "👁" : "◌"}
                      </button>
                      <button type="button" className={btn} aria-label={`Move ${BLOCK_LABELS[s.type]} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                        ↑
                      </button>
                      <button
                        type="button"
                        className={btn}
                        aria-label={`Move ${BLOCK_LABELS[s.type]} down`}
                        disabled={i === sections.length - 1}
                        onClick={() => move(i, i + 1)}
                      >
                        ↓
                      </button>
                    </>
                  )}
                </SortableItem>
              ))}
            </SortableList>
          </div>
          {missing.length > 0 && (
            <select
              className={inputClass}
              value=""
              aria-label="Add section"
              onChange={(ev) => {
                const type = ev.target.value as BlockType;
                if (!type) return;
                const block = defaultBlock(type);
                update((d) => void d.sections.push(block));
                setSelectedId(block.id);
              }}
            >
              <option value="">+ Add section…</option>
              {missing.map((t) => (
                <option key={t} value={t}>
                  {BLOCK_LABELS[t]}
                </option>
              ))}
            </select>
          )}
        </Section>

        {selected ? (
          <div className="flex flex-col gap-6">
            <Section title={BLOCK_LABELS[selected.type]}>
              <Toggle label="Show on website" checked={selected.enabled} onChange={(x) => update((d) => void (d.sections[index].enabled = x))} />
              {VARIANTS[selected.type].length > 1 && (
                <Segmented
                  label="Layout"
                  value={selected.variant}
                  options={VARIANTS[selected.type] as { value: string; label: string }[]}
                  onChange={(x) => update((d) => void (d.sections[index].variant = x as never))}
                />
              )}
              <button
                type="button"
                onClick={() => {
                  if (!confirm(`Delete the ${BLOCK_LABELS[selected.type]} section? Its content will be removed from the draft.`)) return;
                  update((d) => void d.sections.splice(index, 1));
                  setSelectedId(sections[index === 0 ? 1 : 0]?.id);
                }}
                className="w-fit text-xs text-red-600 hover:underline"
              >
                Delete this section
              </button>
            </Section>
            <BlockEditor
              key={selected.id}
              block={selected}
              set={setBlock(index)}
              products={products}
              categories={categories}
              canManageCategories={canManageCategories}
              {...scoped(index)}
            />
          </div>
        ) : (
          <p className="text-sm text-neutral-500">No sections yet. Add one from the list.</p>
        )}
      </div>
      <AutosaveBar e={e} />
    </div>
  );
}

function BlockEditor({
  block,
  set,
  err,
  errs,
  products,
  categories,
  canManageCategories,
}: {
  block: HomeBlock;
  set: (b: HomeBlock) => void;
  err: Err;
  errs: Errs;
  products: PickerProduct[];
  categories: CategoryInput[];
  canManageCategories: boolean;
}) {
  const common = { err, errs };
  switch (block.type) {
    case "hero":
      return <HeroEditor block={block} set={set} {...common} />;
    case "categories":
      return <CategoriesEditor block={block} set={set} categories={categories} canManageCategories={canManageCategories} {...common} />;
    case "newArrivals":
      return <NewArrivalsEditor block={block} set={set} products={products} {...common} />;
    case "featureDuo":
      return <FeatureDuoEditor block={block} set={set} {...common} />;
    case "weaver":
      return <WeaverEditor block={block} set={set} {...common} />;
    case "giftCard":
      return <GiftCardEditor block={block} set={set} {...common} />;
  }
}

/** Shallow-merge helper for block content/style. */
function patch<T extends HomeBlock>(block: T, set: (b: T) => void) {
  return {
    content: (c: Partial<T["content"]>) => set({ ...block, content: { ...block.content, ...c } }),
    style: (s: Partial<T["style"]>) => set({ ...block, style: { ...block.style, ...s } }),
  };
}

function HeroEditor({ block, set, err, errs }: EditorProps<"hero">) {
  const { content: c, style: s } = block;
  const p = patch(block, set);
  return (
    <>
      <Section title="Content">
        <ImageInput label="Image" value={c.image} errors={errs("content.image")} hint="Landscape, min. 2000px wide" onChange={(image) => p.content({ image })} />
        <MobileImageInput value={c.mobileImage} errors={errs("content.mobileImage")} onChange={(mobileImage) => p.content({ mobileImage })} />
        <TextInput label="Overline" value={c.overline} max={40} error={err("content.overline")} hint="Optional small text above the headline" onChange={(overline) => p.content({ overline })} />
        <TextInput label="Headline" value={c.headline} max={60} error={err("content.headline")} onChange={(headline) => p.content({ headline })} />
        <TextInput label="Subcopy" value={c.subcopy} max={140} multiline error={err("content.subcopy")} hint="Optional" onChange={(subcopy) => p.content({ subcopy })} />
        <LinkInput label="Button" value={c.cta} errors={errs("content.cta")} onChange={(cta) => p.content({ cta })} />
      </Section>
      {block.variant === "full-bleed" && (
        <Section title="Style">
          <Segmented
            label="Height (% viewport)"
            value={s.height}
            options={[
              { value: "70", label: "70" },
              { value: "80", label: "80" },
              { value: "88", label: "88" },
              { value: "100", label: "100" },
            ]}
            onChange={(height) => p.style({ height })}
          />
          <Slider label="Overlay darkness" min={0} max={0.8} step={0.01} value={s.overlayOpacity} onChange={(overlayOpacity) => p.style({ overlayOpacity })} />
        </Section>
      )}
    </>
  );
}

function CategoriesEditor({
  block,
  set,
  err,
  categories,
  canManageCategories,
}: EditorProps<"categories"> & { categories: CategoryInput[]; canManageCategories: boolean }) {
  const p = patch(block, set);
  return (
    <>
      <Section title="Content & style">
        <TextInput label="Accessibility label" value={block.content.label} max={40} error={err("content.label")} onChange={(label) => p.content({ label })} />
        <Segmented label="Image aspect ratio" value={block.style.aspectRatio} options={ASPECTS} onChange={(aspectRatio) => p.style({ aspectRatio })} />
      </Section>
      <Section
        title="Categories"
        description="Used in the Home Categories section, shop page tabs, and product breadcrumbs. Category changes go live immediately."
      >
        {canManageCategories ? (
          <div className="flex flex-col gap-3">
            {categories.map((c) => (
              <CategoryEditor key={c.id} originalId={c.id} initial={c} />
            ))}
            <CategoryEditor
              key={`new-${categories.length}`}
              originalId={null}
              initial={{ id: "", slug: "", label: "", image: { src: "", alt: "" }, sortOrder: categories.length }}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {categories.length === 0 ? (
              <p className="text-sm text-neutral-500">No categories yet.</p>
            ) : (
              <ul className="divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white">
                {categories.map((c) => (
                  <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                    <span className="truncate font-medium text-neutral-900">{c.label}</span>
                    <span className="shrink-0 text-xs text-neutral-500">
                      /shop/{c.slug} · <span className="tabular-nums">#{c.sortOrder}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-neutral-500">Only admins can add or edit categories.</p>
          </div>
        )}
      </Section>
    </>
  );
}

function NewArrivalsEditor({ block, set, err, errs, products }: EditorProps<"newArrivals"> & { products: PickerProduct[] }) {
  const { content: c } = block;
  const p = patch(block, set);
  return (
    <>
      <Section title="Content">
        <TextInput label="Heading" value={c.title} max={40} error={err("content.title")} onChange={(title) => p.content({ title })} />
        <Toggle label="Show “View all” link" checked={c.viewAll.enabled} onChange={(enabled) => p.content({ viewAll: { ...c.viewAll, enabled } })} />
        {c.viewAll.enabled && (
          <LinkInput label="Link" value={c.viewAll} errors={errs("content.viewAll")} onChange={(l) => p.content({ viewAll: { ...c.viewAll, ...l } })} />
        )}
      </Section>
      <Section title="Products">
        <Select
          label="Product source"
          value={c.source}
          options={[
            { value: "flagged", label: "Products flagged “New arrival”" },
            { value: "latest", label: "Latest products" },
            { value: "manual", label: "Manual selection" },
          ]}
          onChange={(source) => p.content({ source })}
        />
        <NumberInput label="Max items" min={2} max={12} value={c.maxItems} error={err("content.maxItems")} onChange={(maxItems) => p.content({ maxItems: maxItems ?? 4 })} />
        {c.source === "manual" && (
          <ManualProducts
            slugs={c.productSlugs}
            products={products}
            max={12}
            error={err("content.productSlugs")}
            onChange={(productSlugs) => p.content({ productSlugs })}
          />
        )}
      </Section>
      <Section title="Style">
        <Segmented
          label="Heading alignment"
          value={block.style.headerAlign}
          options={[
            { value: "left", label: "Left" },
            { value: "center", label: "Center" },
          ]}
          onChange={(headerAlign) => p.style({ headerAlign })}
        />
      </Section>
    </>
  );
}

function FeatureDuoEditor({ block, set, err, errs }: EditorProps<"featureDuo">) {
  const { content: c } = block;
  const p = patch(block, set);
  const setCard = (i: 0 | 1, card: (typeof c.cards)[number]) => {
    const cards = [...c.cards] as typeof c.cards;
    cards[i] = card;
    p.content({ cards });
  };
  return (
    <>
      {c.cards.map((card, i) => (
        <Section key={i} title={`Card ${i + 1}`}>
          <ImageInput label="Image" value={card.image} errors={errs(`content.cards.${i}.image`)} hint="Portrait 4:5" onChange={(image) => setCard(i as 0 | 1, { ...card, image })} />
          <MobileImageInput value={card.mobileImage} errors={errs(`content.cards.${i}.mobileImage`)} onChange={(mobileImage) => setCard(i as 0 | 1, { ...card, mobileImage })} />
          <TextInput label="Title" value={card.title} max={24} error={err(`content.cards.${i}.title`)} onChange={(title) => setCard(i as 0 | 1, { ...card, title })} />
          <LinkInput label="Button" value={card.cta} errors={errs(`content.cards.${i}.cta`)} onChange={(cta) => setCard(i as 0 | 1, { ...card, cta })} />
        </Section>
      ))}
      <Section title="Style">
        <TextInput label="Accessibility label" value={c.label} max={40} error={err("content.label")} onChange={(label) => p.content({ label })} />
        <Segmented label="Image aspect ratio" value={block.style.aspectRatio} options={[ASPECTS[1], ASPECTS[2], ASPECTS[0]]} onChange={(aspectRatio) => p.style({ aspectRatio })} />
        <Slider label="Overlay darkness" min={0} max={0.8} step={0.01} value={block.style.overlayOpacity} onChange={(overlayOpacity) => p.style({ overlayOpacity })} />
      </Section>
    </>
  );
}

function WeaverEditor({ block, set, err, errs }: EditorProps<"weaver">) {
  const { content: c } = block;
  const p = patch(block, set);
  return (
    <>
      <Section title="Content">
        {c.image ? (
          <ImageInput label="Weaver portrait" value={c.image} errors={errs("content.image")} hint="Portrait 3:4" onChange={(image) => p.content({ image })} onRemove={() => p.content({ image: null })} />
        ) : (
          <button type="button" className="w-fit rounded-md border border-dashed border-neutral-300 px-3 py-1.5 text-sm text-neutral-600" onClick={() => p.content({ image: { src: "", alt: c.overline || "Weaver portrait" } })}>
            + Add photo (currently placeholder)
          </button>
        )}
        <TextInput label="Overline" value={c.overline} max={40} error={err("content.overline")} onChange={(overline) => p.content({ overline })} />
        <TextInput label="Quote" value={c.quote} max={200} multiline error={err("content.quote")} onChange={(quote) => p.content({ quote })} />
        <RichTextInput label="Story" value={c.body} max={500} rows={4} error={err("content.body")} onChange={(body) => p.content({ body })} />
        {c.link ? (
          <>
            <LinkInput label="Link" value={c.link} errors={errs("content.link")} onChange={(link) => p.content({ link })} />
            <button type="button" className="w-fit text-xs text-red-600 hover:underline" onClick={() => p.content({ link: null })}>
              Remove link
            </button>
          </>
        ) : (
          <button type="button" className="w-fit text-sm text-neutral-600 underline" onClick={() => p.content({ link: { label: "Read their story", href: "/" } })}>
            + Add link
          </button>
        )}
      </Section>
      <Section title="Style">
        <Segmented
          label="Background"
          value={block.style.background}
          options={[
            { value: "secondary", label: "Secondary" },
            { value: "ink", label: "Dark" },
            { value: "surface", label: "Light" },
          ]}
          onChange={(background) => p.style({ background })}
        />
      </Section>
    </>
  );
}

function GiftCardEditor({ block, set, err, errs }: EditorProps<"giftCard">) {
  const { content: c } = block;
  const p = patch(block, set);
  return (
    <Section title="Content">
      <ImageInput label="Card image" value={c.image} errors={errs("content.image")} hint="Landscape 4:3" onChange={(image) => p.content({ image })} />
      <TextInput label="Heading" value={c.title} max={60} error={err("content.title")} onChange={(title) => p.content({ title })} />
      <TextInput label="Description" value={c.body} max={240} multiline error={err("content.body")} hint="Optional" onChange={(body) => p.content({ body })} />
      <LinkInput label="Button" value={c.cta} errors={errs("content.cta")} onChange={(cta) => p.content({ cta })} />
    </Section>
  );
}

// ─── Product picker ─────────────────────────────────────────────────────────

const STATUS_LABEL = { draft: "Draft", active: "Active", archived: "Archived" } as const;

function Thumb({ src, size = 40 }: { src: string | null; size?: number }) {
  return (
    <span className="relative block shrink-0 overflow-hidden rounded bg-neutral-100" style={{ width: size, height: size * 1.25 }}>
      {src && <Image src={src} alt="" fill sizes={`${size}px`} className="object-cover" />}
    </span>
  );
}

/** Ordered manual selection (drag to reorder) plus a searchable picker dialog. */
function ManualProducts({
  slugs,
  products,
  max,
  error,
  onChange,
}: {
  slugs: string[];
  products: PickerProduct[];
  max: number;
  error?: string;
  onChange: (slugs: string[]) => void;
}) {
  const bySlug = useMemo(() => new Map(products.map((x) => [x.slug, x])), [products]);
  const [open, setOpen] = useState(false);
  const btn = "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-neutral-500 hover:bg-neutral-200 hover:text-neutral-900 disabled:opacity-30";

  return (
    <div className="flex flex-col gap-2">
      {slugs.length === 0 ? (
        <p className="rounded-md border border-dashed border-neutral-300 px-3 py-4 text-center text-sm text-neutral-500">No products selected yet.</p>
      ) : (
        <div className="flex flex-col gap-1">
          <SortableList keys={slugs} onMove={(from, to) => onChange(arrayMove(slugs, from, to))}>
            {slugs.map((slug, i) => {
              const product = bySlug.get(slug);
              return (
                <SortableItem key={slug} id={slug} label={product?.name ?? slug} className="flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-1.5 py-1.5">
                  {(handle) => (
                    <>
                      {handle}
                      <Thumb src={product?.image ?? null} size={32} />
                      <span className="min-w-0 flex-1 text-sm">
                        <span className="block truncate">{product?.name ?? slug}</span>
                        {!product ? (
                          <span className="text-xs text-red-600">Product not found or archived</span>
                        ) : product.status !== "active" ? (
                          <span className="text-xs text-amber-700">Still draft, not visible on website</span>
                        ) : (
                          <span className="text-xs text-neutral-500">{formatPrice(product.price)}</span>
                        )}
                      </span>
                      <button type="button" className={btn} disabled={i === 0} aria-label={`Move ${product?.name ?? slug} up`} onClick={() => onChange(arrayMove(slugs, i, i - 1))}>
                        ↑
                      </button>
                      <button
                        type="button"
                        className={`${btn} hover:text-red-600`}
                        aria-label={`Remove ${product?.name ?? slug}`}
                        onClick={() => onChange(slugs.filter((x) => x !== slug))}
                      >
                        ✕
                      </button>
                    </>
                  )}
                </SortableItem>
              );
            })}
          </SortableList>
        </div>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-fit rounded-md border border-neutral-300 bg-white px-3 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
      >
        Select products… <span className="text-neutral-400">({slugs.length}/{max})</span>
      </button>
      {open && <ProductPickerDialog products={products} selected={slugs} max={max} onClose={() => setOpen(false)} onConfirm={onChange} />}
    </div>
  );
}

function ProductPickerDialog({
  products,
  selected,
  max,
  onClose,
  onConfirm,
}: {
  products: PickerProduct[];
  selected: string[];
  max: number;
  onClose: () => void;
  onConfirm: (slugs: string[]) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(selected);

  // Unmounting removes the dialog (and its modal state); calling close() in a cleanup would fire onClose.
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const q = query.trim().toLowerCase();
  const shown = q ? products.filter((x) => `${x.name} ${x.category} ${x.slug}`.toLowerCase().includes(q)) : products;
  const full = picked.length >= max;
  const toggle = (slug: string) => setPicked((cur) => (cur.includes(slug) ? cur.filter((x) => x !== slug) : cur.length < max ? [...cur, slug] : cur));

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(ev) => ev.target === ref.current && onClose()}
      className="m-auto max-h-[85vh] w-[min(640px,calc(100vw-2rem))] flex-col open:flex overflow-hidden rounded-xl border border-neutral-200 bg-white p-0 text-neutral-900 shadow-2xl backdrop:bg-neutral-900/40"
    >
      <header className="flex flex-col gap-3 border-b border-neutral-200 p-4">
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="text-base font-semibold">
            Select products
          </h2>
          <span className={`text-sm tabular-nums ${full ? "font-medium text-amber-700" : "text-neutral-500"}`}>
            {picked.length}/{max} selected
          </span>
        </div>
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(ev) => setQuery(ev.target.value)}
          placeholder="Search by name or category…"
          aria-label="Search products"
          className={inputClass}
        />
      </header>
      <ul className="min-h-0 flex-1 overflow-y-auto p-2">
        {shown.length === 0 && <li className="px-3 py-8 text-center text-sm text-neutral-500">No matching products.</li>}
        {shown.map((x) => {
          const on = picked.includes(x.slug);
          const order = picked.indexOf(x.slug) + 1;
          return (
            <li key={x.slug}>
              <label
                className={`flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 ${on ? "bg-neutral-100" : "hover:bg-neutral-50"} ${!on && full ? "cursor-not-allowed opacity-50" : ""}`}
              >
                <input type="checkbox" checked={on} disabled={!on && full} onChange={() => toggle(x.slug)} className="h-4 w-4 accent-neutral-900" />
                <Thumb src={x.image} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{x.name}</span>
                  <span className="text-xs text-neutral-500">
                    {x.category} · {formatPrice(x.price)}
                  </span>
                </span>
                {x.status !== "active" && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">{STATUS_LABEL[x.status]}</span>}
                {on && <span className="w-5 text-right text-xs text-neutral-500 tabular-nums">#{order}</span>}
              </label>
            </li>
          );
        })}
      </ul>
      <footer className="flex items-center justify-between gap-2 border-t border-neutral-200 p-3">
        <button type="button" onClick={() => setPicked([])} disabled={picked.length === 0} className="text-sm text-neutral-600 hover:underline disabled:opacity-40">
          Clear
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-50">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(picked);
              onClose();
            }}
            className="rounded-md bg-neutral-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-neutral-700"
          >
            Save selection
          </button>
        </div>
      </footer>
    </dialog>
  );
}
