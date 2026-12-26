import type { ThemeSettings, ThemeToken } from "@/lib/settings/schema";

const VAR: Record<ThemeToken, string> = {
  primary: "--brand-primary",
  primaryHover: "--brand-primary-hover",
  secondary: "--brand-secondary",
  accent: "--brand-accent",
  canvas: "--brand-canvas",
  surface: "--brand-surface",
  line: "--brand-line",
  ink: "--brand-ink",
  muted: "--brand-muted",
};

const FONT: Record<ThemeSettings["displayFont"], string> = {
  fraunces: "var(--font-fraunces)",
  cormorant: "var(--font-cormorant)",
  geist: "var(--font-geist-sans)",
};

export function themeCss(theme: ThemeSettings): string {
  // Values are validated as #RRGGBB by themeSchema, so they are safe to inline.
  const vars = (Object.keys(VAR) as ThemeToken[]).map((t) => `${VAR[t]}:${theme[t]}`);
  vars.push(`--brand-font-display:${FONT[theme.displayFont]}`);
  // html:root outranks the :root defaults in globals.css regardless of stylesheet order.
  return `html:root{${vars.join(";")}}`;
}

/** Writes the Master Setting theme into CSS variables consumed by the Tailwind tokens. */
export function ThemeStyle({ theme }: { theme: ThemeSettings }) {
  return <style id="seraya-theme">{themeCss(theme)}</style>;
}
