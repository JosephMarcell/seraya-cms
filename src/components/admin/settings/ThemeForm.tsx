"use client";

import { contrastRatio, shade } from "@/lib/settings/contrast";
import { DEFAULT_THEME } from "@/lib/settings/defaults";
import { CONTRAST_RULES, type ThemeSettings, type ThemeToken } from "@/lib/settings/schema";
import { Field, inputClass, Section, Select } from "../fields";
import { AutosaveBar, useSettingsDraft } from "./useSettingsDraft";

const TOKENS: { key: ThemeToken; label: string; hint: string }[] = [
  { key: "primary", label: "Primary", hint: "Main accent: link hover, badges, newsletter button" },
  { key: "primaryHover", label: "Primary hover", hint: "Primary on hover (darker shade)" },
  { key: "secondary", label: "Secondary", hint: "Hero background, Weaver section, stock note" },
  { key: "accent", label: "Accent", hint: "Focus ring and text selection highlight" },
  { key: "canvas", label: "Background", hint: "Base page background color" },
  { key: "surface", label: "Surface", hint: "Image placeholders, icon button hover" },
  { key: "line", label: "Border", hint: "Borders and dividers" },
  { key: "ink", label: "Primary text", hint: "Headings, body copy, dark buttons, footer" },
  { key: "muted", label: "Secondary text", hint: "Breadcrumbs, captions" },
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
      <Section title="Colors" description="Changes appear immediately in the preview. Combinations below WCAG AA contrast are not saved.">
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
                  Primary changed, but hover is still using the previous color.{" "}
                  <button type="button" className="font-medium underline" onClick={() => update((d) => void (d.primaryHover = shade(d.primary, -0.18)))}>
                    Derive from primary
                  </button>
                </p>
              )}
            </Field>
          ))}
        </div>
        <Select
          label="Display font"
          value={v.displayFont}
          options={[
            { value: "fraunces", label: "Fraunces (serif, default)" },
            { value: "cormorant", label: "Cormorant Garamond (classic serif)" },
            { value: "geist", label: "Geist (modern sans-serif)" },
          ]}
          onChange={(x) => update((d) => void (d.displayFont = x))}
        />
        <button
          type="button"
          onClick={() => e.setValue(structuredClone(DEFAULT_THEME))}
          className="w-fit text-sm text-neutral-600 underline underline-offset-4 hover:text-neutral-900"
        >
          Reset to brand default colors
        </button>
      </Section>

      <Section title="Contrast check" description="At least 4.5:1 for readable text (WCAG AA).">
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
