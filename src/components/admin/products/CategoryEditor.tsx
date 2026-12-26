"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCategory, saveCategory } from "@/lib/products/actions";
import type { CategoryInput } from "@/lib/products/schema";
import { NumberInput, TextInput } from "../fields";
import { ImageInput } from "../ImageInput";
import { usePreview } from "../preview/PreviewContext";
import { useEditor, useToast } from "../useEditor";

const isRenderable = (src: string) => src.startsWith("/images/") || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(src);

export function CategoryEditor({ originalId, initial }: { originalId: string | null; initial: CategoryInput }) {
  const [open, setOpen] = useState(false);
  const [deleting, startDelete] = useTransition();
  const notify = useToast();
  const router = useRouter();
  const preview = usePreview();
  const isNew = originalId === null;

  const e = useEditor(initial, async (v) => {
    const result = await saveCategory(originalId, v);
    if (result.ok) {
      router.refresh();
      preview?.refresh();
      if (isNew) setOpen(false);
    }
    return result;
  });
  const { value: v, update, err, errs } = e;
  const hasError = Object.keys(e.errors).length > 0;

  if (isNew && !open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-fit rounded-md border border-dashed border-neutral-300 px-3 py-2 text-sm text-neutral-600 hover:border-neutral-500 hover:text-neutral-900"
      >
        + Add category
      </button>
    );
  }

  const fields = (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <TextInput label="Name" value={v.label} max={30} error={err("label")} onChange={(label) => update((d) => void (d.label = label))} />
        <TextInput label="URL slug" value={v.slug} error={err("slug")} hint={`/shop/${v.slug || "…"}`} onChange={(slug) => update((d) => void (d.slug = slug))} />
        <NumberInput label="Order" min={0} value={v.sortOrder} error={err("sortOrder")} onChange={(x) => update((d) => void (d.sortOrder = x ?? 0))} />
      </div>
      <TextInput
        label="Internal ID"
        value={v.id}
        error={err("id")}
        hint="Used by products and collections. Changing it also updates linked products."
        onChange={(id) => update((d) => void (d.id = id))}
      />
      <ImageInput label="Image" value={v.image} errors={errs("image")} hint="Portrait 3:4" onChange={(image) => update((d) => void (d.image = image))} />
      <div className="flex items-center justify-between gap-2">
        {!isNew ? (
          <button
            type="button"
            disabled={deleting}
            onClick={() => {
              if (!confirm(`Delete category “${initial.label}”?`)) return;
              startDelete(async () => {
                const result = await deleteCategory(originalId);
                notify(result.ok ? "success" : "error", result.message);
                if (result.ok) {
                  router.refresh();
                  preview?.refresh();
                }
              });
            }}
            className="text-xs text-red-600 hover:underline disabled:opacity-50"
          >
            Delete
          </button>
        ) : (
          <button type="button" onClick={() => setOpen(false)} className="text-xs text-neutral-500 hover:underline">
            Cancel
          </button>
        )}
        <button
          type="button"
          disabled={(!e.dirty && !isNew) || e.pending}
          onClick={e.submit}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40"
        >
          {e.pending ? "Saving…" : isNew ? "Create category" : "Save"}
        </button>
      </div>
    </div>
  );

  if (isNew) {
    return (
      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-xs">
        <h2 className="mb-4 text-sm font-semibold">New category</h2>
        {fields}
      </section>
    );
  }

  return (
    <section className="rounded-lg border border-neutral-200 bg-white shadow-xs">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-neutral-50 ${open ? "rounded-t-lg" : "rounded-lg"}`}
      >
        <span className="relative block h-10 w-8 shrink-0 overflow-hidden rounded bg-neutral-100">
          {isRenderable(v.image.src) && <Image src={v.image.src} alt="" fill sizes="32px" className="object-cover" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-sm font-medium text-neutral-900">{v.label || "Untitled"}</span>
            {hasError ? (
              <span className="h-2 w-2 shrink-0 rounded-full bg-red-500" aria-label="Has error" />
            ) : e.dirty ? (
              <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-label="Unsaved changes" />
            ) : null}
          </span>
          <span className="block truncate text-xs text-neutral-500">
            /shop/{v.slug || "…"} · <span className="tabular-nums">#{v.sortOrder}</span>
          </span>
        </span>
        <span className="shrink-0 rounded-md border border-neutral-200 px-2.5 py-1 text-xs font-medium text-neutral-700">
          {open ? "Close" : "Edit"}
        </span>
      </button>
      {open && <div className="border-t border-neutral-200 p-4">{fields}</div>}
    </section>
  );
}
