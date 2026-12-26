"use client";

import { contrastRatio, shade } from "@/lib/settings/contrast";
import { DEFAULT_THEME } from "@/lib/settings/defaults";
import { CONTRAST_RULES, type ThemeSettings, type ThemeToken } from "@/lib/settings/schema";
import { Field, inputClass, Section, Select } from "../fields";
import { AutosaveBar, useSettingsDraft } from "./useSettingsDraft";

const TOKENS: { key: ThemeToken; label: string; hint: string }[] = [
  { key: "primary", label: "Primary", hint: "Aksen utama: hover link, badge, tombol newsletter" },
  { key: "primaryHover", label: "Primary hover", hint: "Primary saat di-hover (lebih gelap)" },
  { key: "secondary", label: "Secondary", hint: "Background hero, section Weaver, teks stok" },
  { key: "accent", label: "Accent", hint: "Focus ring dan highlight seleksi teks" },
  { key: "canvas", label: "Background", hint: "Warna dasar halaman" },
  { key: "surface", label: "Surface", hint: "Placeholder gambar, hover tombol ikon" },
  { key: "line", label: "Garis", hint: "Border dan divider" },
  { key: "ink", label: "Teks utama", hint: "Judul, body, tombol gelap, footer" },
  { key: "muted", label: "Teks sekunder", hint: "Breadcrumb, keterangan" },
];

const HEX = /^#[0-9a-fA-F]{6}$/;

export function ThemeForm({ initial, live }: { initial: ThemeSettings; live: ThemeSettings }) {
  const e = useSettingsDraft("theme", initial);
  const { value: v, update, err } = e;
  const valid = TOKENS.every((t) => HEX.test(v[t.key]));
  // Primary changed but its hover partner still belongs to the old color.
  const hoverStale = valid && v.primary !== live.primary && v.primaryHover === live.primaryHover;

  return (
    <div className="flex flex-col gap-6">
      <Section title="Warna" description="Perubahan langsung terlihat di preview. Kombinasi dengan kontras kurang dari WCAG AA tidak disimpan.">
        <div className="grid gap-4 sm:grid-cols-2">
          {TOKENS.map((t) => (
            <Field key={t.key} label={t.label} hint={t.hint} error={err(t.key)} htmlFor={`c-${t.key}`}>
              <div className="flex gap-2">
                <input
                  type="color"
                  aria-label={`${t.label} picker`}
                  value={HEX.test(v[t.key]) ? v[t.key] : "#000000"}
                  onChange={(ev) => update((d) => void (d[t.key] = ev.target.value))}
                  className="h-9 w-12 shrink-0 cursor-pointer rounded-md border border-neutral-300 bg-white p-1"
                />
                <input
                  id={`c-${t.key}`}
                  type="text"
                  value={v[t.key]}
                  aria-invalid={err(t.key) ? true : undefined}
                  onChange={(ev) => update((d) => void (d[t.key] = ev.target.value.trim()))}
                  className={`${inputClass} font-mono uppercase`}
                />
              </div>
              {t.key === "primaryHover" && hoverStale && (
                <p className="text-xs text-amber-700">
                  Primary sudah diganti, tapi hover masih warna lama.{" "}
                  <button type="button" className="font-medium underline" onClick={() => update((d) => void (d.primaryHover = shade(d.primary, -0.18)))}>
                    Hitung dari primary
                  </button>
                </p>
              )}
            </Field>
          ))}
        </div>
        <Select
          label="Font judul"
          value={v.displayFont}
          options={[
            { value: "fraunces", label: "Fraunces (serif, default)" },
            { value: "cormorant", label: "Cormorant Garamond (serif klasik)" },
            { value: "geist", label: "Geist (sans-serif modern)" },
          ]}
          onChange={(x) => update((d) => void (d.displayFont = x))}
        />
        <button
          type="button"
          onClick={() => e.setValue(structuredClone(DEFAULT_THEME))}
          className="w-fit text-sm text-neutral-600 underline underline-offset-4 hover:text-neutral-900"
        >
          Reset ke warna default brand
        </button>
      </Section>

      <Section title="Cek kontras" description="Minimal 4.5:1 agar teks terbaca (WCAG AA).">
        <ul className="flex flex-col gap-2">
          {CONTRAST_RULES.map((r) => {
            const fg = r.fg === "white" ? "#ffffff" : v[r.fg];
            const ratio = valid ? contrastRatio(fg, v[r.bg]) : 0;
            const ok = ratio >= 4.5;
            return (
              <li key={r.label} className="flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-8 items-center justify-center rounded text-xs font-semibold" style={{ background: v[r.bg], color: fg }}>
                    Aa
                  </span>
                  <span className="text-neutral-700">{r.label}</span>
                </span>
                <span className={`tabular-nums ${ok ? "text-emerald-700" : "font-medium text-red-600"}`}>
                  {ratio.toFixed(2)} {ok ? "✓" : "✕"}
                </span>
              </li>
            );
          })}
        </ul>
      </Section>
      <AutosaveBar e={e} />
    </div>
  );
}
