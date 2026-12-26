"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/action-result";

// ─── Toasts ─────────────────────────────────────────────────────────────────

type Toast = { id: number; tone: "success" | "error"; message: string };
const ToastContext = createContext<(tone: Toast["tone"], message: string) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);
  const notify = useCallback((tone: Toast["tone"], message: string) => {
    const id = ++nextId.current;
    setToasts((t) => [...t, { id, tone, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);
  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div role="status" aria-live="polite" className="pointer-events-none fixed right-4 bottom-20 z-50 flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <p
            key={t.id}
            className={`pointer-events-auto max-w-sm rounded-md px-4 py-3 text-sm text-white shadow-lg ${t.tone === "success" ? "bg-neutral-900" : "bg-red-600"}`}
          >
            {t.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

// ─── Form state ─────────────────────────────────────────────────────────────

/**
 * Local editing state for an admin form: typed immutable updates, dirty
 * tracking, server-side validation errors keyed by path, and an unsaved
 * changes warning on page leave.
 */
export function useEditor<T>(initial: T, save: (value: T) => Promise<ActionResult>) {
  const [value, setValue] = useState<T>(initial);
  const [saved, setSaved] = useState<string>(() => JSON.stringify(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();
  const notify = useToast();
  const dirty = JSON.stringify(value) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  /** `update(d => { d.title = "x" })`: mutate a copy, never the current state. */
  const update = useCallback((recipe: (draft: T) => void) => {
    setValue((prev) => {
      const next = structuredClone(prev);
      recipe(next);
      return next;
    });
  }, []);

  const submit = () =>
    startTransition(async () => {
      const result = await save(value);
      if (result.ok) {
        setErrors({});
        setSaved(JSON.stringify(value));
        notify("success", result.message);
      } else {
        setErrors(result.fieldErrors ?? {});
        notify("error", result.message);
      }
    });

  const reset = (to: T = JSON.parse(saved) as T) => {
    setValue(to);
    setErrors({});
  };

  /** Error for an exact path, e.g. err("content.headline"). */
  const err = (path: string) => errors[path];
  /** Errors for a nested object, e.g. errs("content.cta") → { label, href }. */
  const errs = (prefix: string) => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(errors)) if (k.startsWith(prefix + ".")) out[k.slice(prefix.length + 1)] = v;
    return out;
  };

  return { value, update, setValue, submit, reset, pending, dirty, errors, err, errs };
}

export function SaveBar({
  dirty,
  pending,
  onSave,
  onReset,
  errorCount,
  saveLabel = "Save draft",
}: {
  dirty: boolean;
  pending: boolean;
  onSave: () => void;
  onReset: () => void;
  errorCount: number;
  saveLabel?: string;
}) {
  return (
    <div className="sticky bottom-4 z-10 mt-6 flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
      <span className="text-sm text-neutral-500">
        {errorCount > 0 ? (
          <span className="text-red-600">{errorCount} {errorCount === 1 ? "field needs" : "fields need"} attention</span>
        ) : dirty ? (
          "You have unsaved changes"
        ) : (
          "All changes saved"
        )}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={onReset}
          className="rounded-md px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 disabled:opacity-40"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={onSave}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40"
        >
          {pending ? "Saving…" : saveLabel}
        </button>
      </div>
    </div>
  );
}
