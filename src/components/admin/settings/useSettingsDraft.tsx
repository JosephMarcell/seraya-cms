"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveSettingsGroup } from "@/lib/settings/actions";
import type { SettingsGroup } from "@/lib/settings/schema";
import { usePreview } from "../preview/PreviewContext";

const DEBOUNCE_MS = 700;

export type AutosaveStatus = "idle" | "saving" | "saved" | "invalid" | "error";

/**
 * Settings form state with autosave to the draft: every valid change is saved
 * after a short pause and the live preview refreshes. Invalid values stay
 * local with inline errors until fixed. Nothing goes live until Publish.
 */
export function useSettingsDraft<T>(group: SettingsGroup, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<AutosaveStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const preview = usePreview();

  // State drives rendering; refs mirror it for async callbacks and unmount.
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial));
  const saved = useRef(savedJson);
  const latest = useRef(value);
  const seq = useRef(0);
  useEffect(() => {
    latest.current = value;
  }, [value]);
  const dirty = JSON.stringify(value) !== savedJson;

  const save = useCallback(
    async (next: T) => {
      const id = ++seq.current;
      const snapshot = JSON.stringify(next);
      setStatus("saving");
      try {
        const result = await saveSettingsGroup(group, next);
        if (id !== seq.current) return; // a newer save superseded this one
        if (result.ok) {
          saved.current = snapshot;
          setSavedJson(snapshot);
          setErrors({});
          setStatus("saved");
          setMessage(null);
          setSavedAt(new Date());
          preview?.refresh();
        } else {
          setErrors(result.fieldErrors ?? {});
          setStatus(result.fieldErrors ? "invalid" : "error");
          setMessage(result.message);
        }
      } catch {
        if (id === seq.current) {
          setStatus("error");
          setMessage("Failed to save. Check your connection; your changes are still in the form.");
        }
      }
    },
    [group, preview],
  );

  // Debounced autosave on every change.
  useEffect(() => {
    if (!dirty) return;
    const t = setTimeout(() => save(value), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [value, dirty, save]);

  // Flush a pending change when leaving the page; warn on tab close.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (JSON.stringify(latest.current) !== saved.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      if (JSON.stringify(latest.current) !== saved.current) void saveSettingsGroup(group, latest.current);
    };
  }, [group]);

  /** `update(d => { d.title = "x" })`: mutate a copy, never the current state. */
  const update = useCallback((recipe: (draft: T) => void) => {
    setValue((prev) => {
      const next = structuredClone(prev);
      recipe(next);
      return next;
    });
  }, []);

  const err = (path: string) => errors[path];
  const errs = (prefix: string) => {
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(errors)) if (k.startsWith(prefix + ".")) out[k.slice(prefix.length + 1)] = v;
    return out;
  };

  return { value, update, setValue, errors, err, errs, status, message, savedAt, dirty, retry: () => save(latest.current) };
}

const time = new Intl.DateTimeFormat("en-US", { timeStyle: "short" });

export function AutosaveBar({ e }: { e: Pick<ReturnType<typeof useSettingsDraft>, "status" | "message" | "savedAt" | "errors" | "dirty" | "retry"> }) {
  const count = Object.keys(e.errors).length;
  let text: React.ReactNode;
  let tone = "text-neutral-500";
  if (e.status === "saving") text = "Saving to draft…";
  else if (e.status === "invalid") {
    text = `${count} ${count === 1 ? "field needs" : "fields need"} attention. Changes not saved yet.`;
    tone = "text-red-600";
  } else if (e.status === "error") {
    text = e.message ?? "Failed to save.";
    tone = "text-red-600";
  } else if (e.dirty) text = "Unsaved changes…";
  else if (e.savedAt) text = `Auto-saved to draft · ${time.format(e.savedAt)}`;
  else text = "Changes auto-save to draft. Publish to make them live on the website.";

  return (
    <div className="sticky bottom-4 z-10 mt-6 flex items-center justify-between gap-3 rounded-lg border border-neutral-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
      <span role="status" aria-live="polite" className={`flex items-center gap-2 text-sm ${tone}`}>
        <span
          className={`h-2 w-2 rounded-full ${
            e.status === "saving" ? "animate-pulse bg-amber-500" : e.status === "invalid" || e.status === "error" ? "bg-red-500" : "bg-emerald-500"
          }`}
        />
        {text}
      </span>
      {e.status === "error" && (
        <button type="button" onClick={e.retry} className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-50">
          Retry
        </button>
      )}
    </div>
  );
}
