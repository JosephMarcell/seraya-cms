import { BLOCK_LABELS } from "./defaults";
import { SETTINGS_GROUPS, settingsGroups, type SiteSettings } from "./schema";

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Human-readable list of what differs between two settings documents, e.g. ["Home: Hero, urutan section", "Tema & Warna"]. */
export function describeChanges(before: SiteSettings | null, after: SiteSettings): string[] {
  if (!before) return ["Versi awal"];
  const out: string[] = [];
  for (const group of SETTINGS_GROUPS) {
    const def = settingsGroups[group];
    if (same(def.get(before), def.get(after))) continue;
    if (group !== "home") {
      out.push(def.label);
      continue;
    }
    const a = before.pages.home.sections;
    const b = after.pages.home.sections;
    const parts: string[] = [];
    if (!same(a.map((s) => s.type), b.map((s) => s.type))) parts.push("urutan/daftar section");
    for (const block of b) {
      const prev = a.find((s) => s.type === block.type);
      if (prev && !same(prev, block)) parts.push(BLOCK_LABELS[block.type]);
    }
    out.push(parts.length ? `${def.label}: ${parts.join(", ")}` : def.label);
  }
  return out;
}
