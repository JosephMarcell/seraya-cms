import type { z } from "zod";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** Zod issues → { "content.headline": "Required" } for inline form errors. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    out[key] ??= issue.message;
  }
  return out;
}

export function invalid(error: z.ZodError): ActionResult {
  const errors = fieldErrors(error);
  const count = Object.keys(errors).length;
  return { ok: false, message: `Please check ${count} invalid ${count === 1 ? "field" : "fields"}.`, fieldErrors: errors };
}

export const UNAUTHORIZED: ActionResult = { ok: false, message: "Session expired. Please sign in again." };
