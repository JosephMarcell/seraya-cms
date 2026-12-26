"use client";

import { upload } from "@vercel/blob/client";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { Field, inputClass, TextInput, Toggle } from "./fields";

type Focal = { x: number; y: number };
type ImageValue = { src: string; alt: string; focalPoint?: Focal };
type UploadMode = "blob" | "local" | "unconfigured";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

const isRenderable = (src: string) => src.startsWith("/images/") || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(src);

let uploadModePromise: Promise<UploadMode> | null = null;

function getUploadMode(): Promise<UploadMode> {
  if (!uploadModePromise) {
    uploadModePromise = fetch("/api/upload", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memeriksa konfigurasi upload.");
        const data = (await res.json()) as { mode?: UploadMode };
        if (data.mode !== "blob" && data.mode !== "local" && data.mode !== "unconfigured") {
          throw new Error("Konfigurasi upload tidak valid.");
        }
        return data.mode;
      })
      .catch((error) => {
        uploadModePromise = null;
        throw error;
      });
  }
  return uploadModePromise;
}

/** Derive readable alt text from a filename when uploading into an empty slot. */
function altFromFileName(fileName: string): string {
  return (
    fileName
      .replace(/\.[^/.]+$/, "")
      .replace(/[-_]+/g, " ")
      .trim()
      .slice(0, 125) || "Gambar"
  );
}

/** Upload via Vercel Blob (prod) or local multipart endpoint (dev); returns the public URL. */
async function uploadImage(file: File): Promise<string> {
  const mode = await getUploadMode();
  if (mode === "unconfigured") {
    throw new Error("Upload belum dikonfigurasi (BLOB_READ_WRITE_TOKEN kosong).");
  }
  if (mode === "blob") {
    const safeName = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
    const blob = await upload(`seraya/${safeName}`, file, { access: "public", handleUploadUrl: "/api/upload" });
    return blob.url;
  }
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form });
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new Error(body.error || "Upload gagal");
  }
  return body.url;
}

/** Thumbnail showing the whole image; click (or arrow keys) sets the focal point the site crops around. */
function FocalPicker({ src, focal, onChange }: { src: string; focal?: Focal; onChange: (f: Focal) => void }) {
  const f = focal ?? { x: 0.5, y: 0.5 };
  const set = (x: number, y: number) => onChange({ x: Math.round(Math.min(1, Math.max(0, x)) * 100) / 100, y: Math.round(Math.min(1, Math.max(0, y)) * 100) / 100 });
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Titik fokus gambar"
      aria-valuetext={`${Math.round(f.x * 100)}% dari kiri, ${Math.round(f.y * 100)}% dari atas`}
      aria-valuenow={Math.round(f.x * 100)}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 0.1 : 0.02;
        const moves: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
        const m = moves[e.key];
        if (!m) return;
        e.preventDefault();
        set(f.x + m[0], f.y + m[1]);
      }}
      className="relative w-full cursor-crosshair overflow-hidden rounded-md border border-neutral-200 bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
    >
      <Image src={src} alt="" width={480} height={360} sizes="240px" className="block h-auto w-full" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-neutral-900/40 shadow-[0_0_0_1px_rgba(0,0,0,0.5)]"
        style={{ left: `${f.x * 100}%`, top: `${f.y * 100}%` }}
      />
    </div>
  );
}

function SourceField({
  id,
  label,
  hint,
  src,
  error,
  onSrc,
}: {
  id: string;
  label: string;
  hint?: string;
  src: string;
  error?: string;
  onSrc: (src: string, fileName?: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const onSrcRef = useRef(onSrc);
  useEffect(() => {
    onSrcRef.current = onSrc;
  }, [onSrc]);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function onFile(file: File) {
    setUploadError(null);
    if (!ALLOWED_TYPES.has(file.type)) {
      setUploadError("Format gambar harus JPG, PNG, WebP, atau AVIF.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (file.size <= 0) {
      setUploadError("File gambar kosong.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Ukuran gambar maksimal 8 MB.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setBusy(true);
    try {
      onSrcRef.current(await uploadImage(file), file.name);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload gagal");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <Field label={label} hint={hint} error={error ?? uploadError ?? undefined} htmlFor={id}>
      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={src}
          placeholder="/images/... atau upload"
          aria-invalid={error ? true : undefined}
          className={inputClass}
          onChange={(e) => onSrc(e.target.value)}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="shrink-0 rounded-md border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-800 hover:bg-neutral-50 disabled:opacity-50"
        >
          {busy ? "Mengupload…" : "Upload"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
      </div>
    </Field>
  );
}

function Preview({ src, focal, onFocal }: { src: string; focal?: Focal; onFocal: (f: Focal) => void }) {
  return (
    <div className="w-full shrink-0 sm:w-48">
      {src && isRenderable(src) ? (
        <>
          <FocalPicker src={src} focal={focal} onChange={onFocal} />
          <p className="mt-1 text-[11px] leading-tight text-neutral-500">Klik bagian terpenting. Crop di website akan menjaganya tetap terlihat.</p>
        </>
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center rounded-md border border-neutral-200 bg-neutral-100 text-xs text-neutral-400">Belum ada gambar</div>
      )}
    </div>
  );
}

/**
 * Image picker: upload to Vercel Blob or a /images/... path, focal point, and
 * required alt text (accessibility + SEO).
 */
export function ImageInput({
  label,
  value,
  onChange,
  errors,
  hint,
  onRemove,
}: {
  label: string;
  value: ImageValue;
  onChange: (value: ImageValue) => void;
  errors?: Record<string, string>;
  hint?: string;
  /** When set, shows a "remove image" action (for optional images). */
  onRemove?: () => void;
}) {
  const id = useId();
  const latestRef = useRef(value);
  useEffect(() => {
    latestRef.current = value;
  }, [value]);
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Preview src={value.src} focal={value.focalPoint} onFocal={(focalPoint) => onChange({ ...latestRef.current, focalPoint })} />
      <div className="flex flex-1 flex-col gap-3">
        <SourceField
          id={id}
          label={label}
          hint={hint}
          src={value.src}
          error={errors?.src}
          onSrc={(src, fileName) => {
            const current = latestRef.current;
            const alt = current.alt.trim() === "" && fileName ? altFromFileName(fileName) : current.alt;
            onChange({ ...current, src, alt });
          }}
        />
        <TextInput
          label="Alt text"
          value={value.alt}
          max={125}
          error={errors?.alt}
          hint="Deskripsikan gambar untuk pembaca layar"
          onChange={(alt) => onChange({ ...latestRef.current, alt })}
        />
        {onRemove && (
          <button type="button" onClick={onRemove} className="w-fit text-xs text-red-600 hover:underline">
            Hapus gambar
          </button>
        )}
      </div>
    </div>
  );
}

/** Optional art-directed image for screens below 768px (same subject, portrait crop). */
export function MobileImageInput({
  value,
  onChange,
  errors,
}: {
  value: { src: string; focalPoint?: Focal } | null;
  onChange: (value: { src: string; focalPoint?: Focal } | null) => void;
  errors?: Record<string, string>;
}) {
  const id = useId();
  const latestRef = useRef(value);
  useEffect(() => {
    latestRef.current = value;
  }, [value]);
  return (
    <div className="flex flex-col gap-3 rounded-md border border-dashed border-neutral-300 p-3">
      <Toggle
        label="Gambar berbeda untuk mobile"
        hint="Mis. versi portrait agar produk tidak terpotong di HP. Alt text memakai gambar utama."
        checked={value !== null}
        onChange={(on) => onChange(on ? { src: "" } : null)}
      />
      {value && (
        <div className="flex flex-col gap-3 sm:flex-row">
          <Preview
            src={value.src}
            focal={value.focalPoint}
            onFocal={(focalPoint) => {
              const current = latestRef.current;
              if (!current) return;
              onChange({ ...current, focalPoint });
            }}
          />
          <div className="flex-1">
            <SourceField
              id={id}
              label="Gambar mobile"
              hint="Portrait 4:5 atau 9:16"
              src={value.src}
              error={errors?.src}
              onSrc={(src) => {
                const current = latestRef.current;
                if (!current) return;
                onChange({ ...current, src });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Logo upload with a preview on the background it will sit on. null = built-in wordmark. */
export function LogoInput({
  label,
  hint,
  value,
  onChange,
  error,
  dark = false,
  emptyLabel,
}: {
  label: string;
  hint: string;
  value: { src: string } | null;
  onChange: (value: { src: string } | null) => void;
  error?: string;
  dark?: boolean;
  emptyLabel: string;
}) {
  const id = useId();
  const latestRef = useRef(value);
  useEffect(() => {
    latestRef.current = value;
  }, [value]);
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <div
        className={`flex h-20 w-full shrink-0 items-center justify-center rounded-md border p-3 sm:w-48 ${dark ? "border-neutral-700 bg-neutral-900 text-white/60" : "border-neutral-200 bg-white text-neutral-400"}`}
      >
        {value?.src && isRenderable(value.src) ? (
          <span className="relative block h-full w-full">
            <Image src={value.src} alt="" fill sizes="192px" className="object-contain" />
          </span>
        ) : (
          <span className="text-center text-xs">{emptyLabel}</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <SourceField
          id={id}
          label={label}
          hint={hint}
          src={value?.src ?? ""}
          error={error}
          onSrc={(src) => {
            const current = latestRef.current;
            onChange(src ? (current ? { ...current, src } : { src }) : null);
          }}
        />
        {value && (
          <button type="button" onClick={() => onChange(null)} className="w-fit text-xs text-red-600 hover:underline">
            Hapus logo
          </button>
        )}
      </div>
    </div>
  );
}
