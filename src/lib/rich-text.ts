/**
 * Tiny Markdown subset for editor-written copy: **bold**, *italic*, [link](/path),
 * "- " bullet lists, blank line = new paragraph, single newline = line break.
 * Parsed into a tree that is rendered as React elements (never raw HTML), so
 * stored text can't inject markup. Plain text without syntax renders unchanged.
 */

export type Inline =
  | { type: "text"; value: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type Block = { type: "p"; lines: Inline[][] } | { type: "ul"; items: Inline[][] };

const SAFE_HREF = /^(\/(?!\/)|#|https?:\/\/|mailto:)/i;
export const isSafeHref = (href: string) => SAFE_HREF.test(href);

const TOKEN = /\*\*(.+?)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)|\*([^*\n]+)\*|_([^_\n]+)_/;

export function parseInline(text: string, allowLinks = true): Inline[] {
  const out: Inline[] = [];
  let rest = text;
  while (rest) {
    const m = TOKEN.exec(rest);
    if (!m) {
      out.push({ type: "text", value: rest });
      break;
    }
    if (m.index > 0) out.push({ type: "text", value: rest.slice(0, m.index) });
    const [whole, bold, label, href, em1, em2] = m;
    if (bold !== undefined) out.push({ type: "strong", children: parseInline(bold, allowLinks) });
    else if (label !== undefined) {
      if (allowLinks && isSafeHref(href)) out.push({ type: "link", href, children: parseInline(label, false) });
      else out.push({ type: "text", value: label });
    } else out.push({ type: "em", children: parseInline(em1 ?? em2, allowLinks) });
    rest = rest.slice(m.index + whole.length);
  }
  return out;
}

const BULLET = /^\s*[-*•]\s+/;

export function parseRichText(source: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of source.replace(/\r\n?/g, "\n").split(/\n\s*\n/)) {
    const lines = chunk.split("\n").filter((l) => l.trim());
    if (!lines.length) continue;
    if (lines.every((l) => BULLET.test(l))) blocks.push({ type: "ul", items: lines.map((l) => parseInline(l.replace(BULLET, "").trim())) });
    else blocks.push({ type: "p", lines: lines.map((l) => parseInline(l.trim())) });
  }
  return blocks;
}

/** Text without the markup, e.g. for meta descriptions. */
export function richTextToPlain(source: string): string {
  const flat = (nodes: Inline[]): string => nodes.map((n) => (n.type === "text" ? n.value : flat(n.children))).join("");
  return parseRichText(source)
    .map((b) => (b.type === "p" ? b.lines.map(flat).join(" ") : b.items.map(flat).join(", ")))
    .join(" ");
}
