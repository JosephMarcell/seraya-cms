/**
 * postMessage protocol between the admin (parent) and the storefront preview
 * iframe. Both sides check `event.origin === location.origin`.
 */

export type ToPreview =
  | { source: "seraya-admin"; type: "refresh" }
  | { source: "seraya-admin"; type: "isolate"; id: string | null };

export type FromPreview =
  | { source: "seraya-preview"; type: "ready" }
  | { source: "seraya-preview"; type: "isolated"; height: number | null }
  | { source: "seraya-preview"; type: "height"; height: number };

export function isToPreview(data: unknown): data is ToPreview {
  return typeof data === "object" && data !== null && (data as { source?: string }).source === "seraya-admin";
}

export function isFromPreview(data: unknown): data is FromPreview {
  return typeof data === "object" && data !== null && (data as { source?: string }).source === "seraya-preview";
}
