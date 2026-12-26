"use client";

import { useId, useRef, useState } from "react";
import { isSafeHref } from "@/lib/rich-text";
import { RichText } from "@/components/ui/RichText";
import { Field, inputClass } from "./fields";

type Edit = { text: string; start: number; end: number };

/** Wrap the selection in markers, or remove them if it is already wrapped. */
function wrap(value: string, start: number, end: number, marker: string, placeholder: string): Edit {
  const before = value.slice(0, start);
  const after = value.slice(end);
  if (before.endsWith(marker) && after.startsWith(marker)) {
    return { text: before.slice(0, -marker.length) + value.slice(start, end) + after.slice(marker.length), start: start - marker.length, end: end - marker.length };
  }
  const inner = value.slice(start, end) || placeholder;
  return { text: before + marker + inner + marker + after, start: start + marker.length, end: start + marker.length + inner.length };
}

/** Toggle "- " on every line touched by the selection. */
function toggleList(value: string, start: number, end: number): Edit {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const nextBreak = value.indexOf("\n", end);
  const lineEnd = nextBreak === -1 ? value.length : nextBreak;
  const lines = value.slice(lineStart, lineEnd).split("\n");
  const allListed = lines.every((l) => l.startsWith("- "));
  const changed = lines.map((l) => (allListed ? l.slice(2) : l.startsWith("- ") ? l : `- ${l}`)).join("\n");
  return { text: value.slice(0, lineStart) + changed + value.slice(lineEnd), start: lineStart, end: lineStart + changed.length };
}

/**
 * Textarea with a small formatting toolbar (bold, italic, link, list) and a
 * preview tab. Stores a Markdown subset; rendered safely by <RichText>.
 */
export function RichTextInput({
  label,
  value,
  onChange,
  max,
  error,
  hint,
  rows = 5,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  error?: string;
  hint?: string;
  rows?: number;
}) {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");

  function apply(make: (v: string, s: number, e: number) => Edit | null) {
    const el = ref.current;
    if (!el) return;
    const edit = make(value, el.selectionStart, el.selectionEnd);
    if (!edit) return;
    onChange(edit.text);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(edit.start, edit.end);
    });
  }

  const link = () =>
    apply((v, s, e) => {
      const href = window.prompt("URL link (mis. /shop/totebag atau https://…)", "/");
      if (!href) return null;
      if (!isSafeHref(href.trim())) {
        window.alert("URL harus diawali /, #, https:// atau mailto:");
        return null;
      }
      const text = v.slice(s, e) || "teks link";
      const md = `[${text}](${href.trim()})`;
      return { text: v.slice(0, s) + md + v.slice(e), start: s + 1, end: s + 1 + text.length };
    });

  const onKeyDown = (ev: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    const k = ev.key.toLowerCase();
    if (k === "b") apply((v, s, e) => wrap(v, s, e, "**", "teks tebal"));
    else if (k === "i") apply((v, s, e) => wrap(v, s, e, "*", "teks miring"));
    else if (k === "k") link();
    else return;
    ev.preventDefault();
  };

  const tool = "inline-flex h-7 min-w-7 items-center justify-center rounded px-1.5 text-sm text-neutral-700 hover:bg-neutral-200 disabled:opacity-40";
  const tabBtn = (t: typeof tab, text: string) => (
    <button
      type="button"
      aria-pressed={tab === t}
      onClick={() => setTab(t)}
      className={`rounded px-2 py-1 text-xs ${tab === t ? "bg-white font-medium text-neutral-900 shadow-xs" : "text-neutral-600"}`}
    >
      {text}
    </button>
  );

  return (
    <Field
      label={label}
      hint={hint ?? "**tebal**, *miring*, [link](/url), baris diawali “- ” jadi daftar. Baris kosong = paragraf baru."}
      error={error}
      htmlFor={id}
      counter={max ? { value: value.length, max } : undefined}
    >
      <div className="overflow-hidden rounded-md border border-neutral-300 focus-within:border-neutral-900 focus-within:ring-1 focus-within:ring-neutral-900">
        <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-1.5 py-1">
          <div className="flex items-center gap-0.5" role="toolbar" aria-label={`Format ${label}`}>
            <button type="button" className={`${tool} font-bold`} disabled={tab !== "write"} title="Tebal (Ctrl+B)" aria-label="Tebal" onClick={() => apply((v, s, e) => wrap(v, s, e, "**", "teks tebal"))}>
              B
            </button>
            <button type="button" className={`${tool} italic`} disabled={tab !== "write"} title="Miring (Ctrl+I)" aria-label="Miring" onClick={() => apply((v, s, e) => wrap(v, s, e, "*", "teks miring"))}>
              I
            </button>
            <button type="button" className={tool} disabled={tab !== "write"} title="Link (Ctrl+K)" aria-label="Link" onClick={link}>
              🔗
            </button>
            <button type="button" className={tool} disabled={tab !== "write"} title="Daftar" aria-label="Daftar berpoin" onClick={() => apply(toggleList)}>
              • —
            </button>
          </div>
          <div className="inline-flex rounded-md bg-neutral-200/70 p-0.5">
            {tabBtn("write", "Tulis")}
            {tabBtn("preview", "Pratinjau")}
          </div>
        </div>
        {tab === "write" ? (
          <textarea
            ref={ref}
            id={id}
            rows={rows}
            value={value}
            aria-invalid={error ? true : undefined}
            onKeyDown={onKeyDown}
            onChange={(e) => onChange(e.target.value)}
            className={`${inputClass} rounded-none border-0 shadow-none focus:ring-0`}
          />
        ) : (
          <div className="min-h-24 bg-white px-3 py-2 text-sm text-neutral-800">
            {value.trim() ? <RichText text={value} linkClassName="underline underline-offset-2" /> : <span className="text-neutral-400">Kosong</span>}
          </div>
        )}
      </div>
    </Field>
  );
}
