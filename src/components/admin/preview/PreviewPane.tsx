"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { EyeIcon, MinusIcon } from "@/components/icons";
import { usePreview } from "./PreviewContext";

const DESKTOP_WIDTH = 1440;
const MOBILE_WIDTH = 390;
const DESKTOP_VIEWPORT_HEIGHT = 900;
const MOBILE_VIEWPORT_HEIGHT = 844;

const subscribeResize = (onStoreChange: () => void) => {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
};
const getMaxBoxHeight = () => Math.max(240, window.innerHeight - 160);
const getServerMaxBoxHeight = () => 720;

export function PreviewGrid({ children }: { children: React.ReactNode }) {
  const minimized = usePreview()?.minimized ?? false;
  return (
    <div
      className={`grid items-start gap-6 ${
        minimized ? "xl:grid-cols-[minmax(0,1fr)_auto]" : "xl:grid-cols-[minmax(0,1fr)_minmax(420px,0.9fr)]"
      }`}
    >
      <div className="min-w-0">{children}</div>
      <PreviewPane />
    </div>
  );
}

/**
 * Live preview of the storefront with the saved draft (/preview iframe).
 * Desktop renders at 1440px and is scaled to fit; mobile renders at 390px.
 * Inline on wide screens, a full-screen sheet below xl.
 */
export function PreviewPane() {
  const preview = usePreview();
  // Read plain values up front: the API object also carries the iframe ref.
  const sheetOpen = preview?.sheetOpen ?? false;
  const minimized = preview?.minimized ?? false;
  const isIsolated = (preview?.isolated ?? null) !== null;
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [boxWidth, setBoxWidth] = useState(0);
  const [boxHeight, setBoxHeight] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const maxBoxHeight = useSyncExternalStore(subscribeResize, getMaxBoxHeight, getServerMaxBoxHeight);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const nextWidth = entry.contentRect.width;
      setBoxWidth((prev) => (prev === nextWidth ? prev : nextWidth));
      if (!isIsolated) {
        const nextHeight = entry.contentRect.height;
        setBoxHeight((prev) => (prev === nextHeight ? prev : nextHeight));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [sheetOpen, isIsolated, minimized]);

  if (!preview) return null;
  const { path, frameKey, iframeRef, refresh, isolated, ready, contentHeight, setSheetOpen, setMinimized } = preview;
  const src = path === "/" ? "/preview" : `/preview${path}`;
  const loading = loadedKey !== frameKey;
  const hidden = isolated !== null && !isolated.enabled;
  const waiting = isolated !== null && !ready;
  const width = device === "desktop" ? DESKTOP_WIDTH : MOBILE_WIDTH;
  const scale = boxWidth > 0 ? Math.min(1, boxWidth / width) : 1;
  const virtualHeight = device === "desktop" ? DESKTOP_VIEWPORT_HEIGHT : MOBILE_VIEWPORT_HEIGHT;
  const scaledHeight = contentHeight !== null ? Math.ceil(contentHeight * scale) : null;
  const targetBoxHeight = scaledHeight !== null ? Math.min(scaledHeight, maxBoxHeight) : Math.min(480, maxBoxHeight);
  const scrollable = isIsolated && !hidden && scaledHeight !== null && scaledHeight > maxBoxHeight;
  const iframeHeight = isIsolated ? (hidden ? virtualHeight : Math.max(virtualHeight, contentHeight ?? 0)) : boxHeight / scale;
  const iframeEl = boxWidth > 0 && (
    <iframe
      ref={iframeRef}
      src={src}
      title="Preview website (draft)"
      onLoad={() => setLoadedKey(frameKey)}
      className={`absolute top-0 origin-top-left border-0 bg-white ${waiting ? "opacity-0" : ""}`}
      style={{
        width,
        height: iframeHeight,
        transform: `scale(${scale})`,
        left: Math.max(0, (boxWidth - width * scale) / 2),
      }}
    />
  );

  const frame = (
    <div className={`flex ${isIsolated ? "max-h-full" : "h-full"} min-h-0 flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-xs`}>
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-3 py-2">
        <span className="flex items-center gap-2 text-xs font-semibold tracking-wider text-neutral-500 uppercase">
          Preview draft
          {(loading || (waiting && !hidden)) && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" aria-label="Memuat" />}
        </span>
        <div className="flex items-center gap-1">
          <div className="inline-flex rounded-md border border-neutral-300 bg-neutral-100 p-0.5" role="group" aria-label="Ukuran layar">
            {(["desktop", "mobile"] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={device === d}
                onClick={() => setDevice(d)}
                className={`rounded px-2 py-1 text-xs ${device === d ? "bg-white font-medium shadow-xs" : "text-neutral-600"}`}
              >
                {d === "desktop" ? "🖥 Desktop" : "📱 Mobile"}
              </button>
            ))}
          </div>
          <button type="button" onClick={refresh} className="rounded px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-100" aria-label="Muat ulang preview">
            ↻
          </button>
          <a href={src} target="_blank" rel="noopener" className="rounded px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-100" aria-label="Buka preview di tab baru">
            ↗
          </a>
          {!sheetOpen && (
            <button
              type="button"
              onClick={() => setMinimized(true)}
              className="inline-flex h-6 w-6 items-center justify-center rounded text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
              aria-label="Minimize preview"
              title="Minimize preview"
            >
              <MinusIcon size={14} />
            </button>
          )}
          {sheetOpen && (
            <button type="button" onClick={() => setSheetOpen(false)} className="rounded px-2 py-1 text-sm text-neutral-600 hover:bg-neutral-100" aria-label="Tutup preview">
              ✕
            </button>
          )}
        </div>
      </div>
      <div
        ref={boxRef}
        className={`relative bg-neutral-100 ${
          isIsolated
            ? hidden
              ? "h-48 shrink-0 overflow-hidden"
              : `min-h-0 overflow-x-hidden [scrollbar-gutter:stable] ${scrollable ? "overflow-y-auto" : "overflow-y-hidden"}`
            : "min-h-0 flex-1 overflow-hidden"
        }`}
        style={isIsolated && !hidden ? { height: targetBoxHeight } : undefined}
      >
        <div
          className={`relative overflow-hidden ${isIsolated && !hidden ? "" : "h-full"}`}
          style={isIsolated && !hidden ? { height: scaledHeight ?? targetBoxHeight } : undefined}
        >
          {iframeEl}
        </div>
        {hidden && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-neutral-100 p-6 text-center">
            <p className="max-w-xs text-sm text-neutral-600">
              {isolated.id
                ? "Section ini sedang disembunyikan di website. Aktifkan “Tampilkan di website” untuk melihat previewnya."
                : "Belum ada section untuk ditampilkan."}
            </p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {!minimized && (
        <div className={`sticky top-20 hidden ${isIsolated ? "max-h-[calc(100vh-6.5rem)]" : "h-[calc(100vh-6.5rem)]"} xl:block`}>
          {!sheetOpen && frame}
        </div>
      )}
      {minimized && !sheetOpen && (
        <div className="sticky top-20 hidden xl:block">
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="flex flex-col items-center gap-2 rounded-lg border border-neutral-200 bg-white px-2.5 py-3 text-neutral-600 shadow-xs transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-900"
            aria-label="Tampilkan preview"
            title="Tampilkan preview"
          >
            <EyeIcon size={16} />
            <span className="text-[11px] font-semibold tracking-wider uppercase [writing-mode:vertical-rl]">
              Preview
            </span>
          </button>
        </div>
      )}
      {sheetOpen ? (
        <div className="fixed inset-0 z-40 flex flex-col bg-neutral-900/40 p-2 sm:p-4" role="dialog" aria-modal="true" aria-label="Preview">
          {frame}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="fixed right-4 bottom-20 z-30 inline-flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg hover:bg-neutral-700 xl:hidden"
        >
          <EyeIcon size={16} />
          Preview
        </button>
      )}
    </>
  );
}
