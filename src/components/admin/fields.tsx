"use client";

import { useId } from "react";

/** Admin form controls. Neutral Tailwind palette on purpose: the admin must stay readable whatever theme is set. */

export const inputClass =
  "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-xs placeholder:text-neutral-400 focus:border-neutral-900 focus:outline-none focus:ring-1 focus:ring-neutral-900 disabled:bg-neutral-100 aria-invalid:border-red-500 aria-invalid:ring-red-500";

export function Field({
  label,
  hint,
  error,
  counter,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  counter?: { value: number; max: number };
  htmlFor?: string;
  children: React.ReactNode;
}) {
  const over = counter && counter.value > counter.max;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={htmlFor} className="text-sm font-medium text-neutral-800">
          {label}
        </label>
        {counter && (
          <span className={`text-xs tabular-nums ${over ? "font-medium text-red-600" : "text-neutral-400"}`}>
            {counter.value}/{counter.max}
          </span>
        )}
      </div>
      {children}
      {error ? <p className="text-xs text-red-600">{error}</p> : hint ? <p className="text-xs text-neutral-500">{hint}</p> : null}
    </div>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  max,
  error,
  hint,
  placeholder,
  multiline = false,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  error?: string;
  hint?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}) {
  const id = useId();
  const props = {
    id,
    value,
    placeholder,
    "aria-invalid": error ? true : undefined,
    className: inputClass,
  };
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id} counter={max ? { value: value.length, max } : undefined}>
      {multiline ? (
        <textarea {...props} rows={rows} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input {...props} type="text" onChange={(e) => onChange(e.target.value)} />
      )}
    </Field>
  );
}

export function NumberInput({
  label,
  value,
  onChange,
  error,
  hint,
  min,
  max,
  nullable = false,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
  error?: string;
  hint?: string;
  min?: number;
  max?: number;
  nullable?: boolean;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value ?? ""}
        aria-invalid={error ? true : undefined}
        className={inputClass}
        onChange={(e) => {
          const raw = e.target.value;
          onChange(raw === "" ? (nullable ? null : 0) : Number(raw));
        }}
      />
    </Field>
  );
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  error,
  hint,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} error={error} htmlFor={id}>
      <select id={id} value={value} className={inputClass} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium text-neutral-800">{label}</legend>
      <div className="inline-flex w-fit flex-wrap rounded-md border border-neutral-300 bg-neutral-100 p-0.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`rounded px-3 py-1.5 text-sm transition-colors ${
              value === o.value ? "bg-white font-medium text-neutral-900 shadow-xs" : "text-neutral-600 hover:text-neutral-900"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col">
        <label htmlFor={id} className="text-sm font-medium text-neutral-800">
          {label}
        </label>
        {hint && <span className="text-xs text-neutral-500">{hint}</span>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 ${
          checked ? "bg-neutral-900" : "bg-neutral-300"
        }`}
      >
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <div className="flex items-center gap-3">
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 accent-neutral-900"
        />
        <span className="w-10 text-right text-sm tabular-nums text-neutral-700">{value.toFixed(2)}</span>
      </div>
    </Field>
  );
}

export function LinkInput({
  label,
  value,
  onChange,
  errors,
  hrefOptional = false,
}: {
  label: string;
  value: { label: string; href: string };
  onChange: (value: { label: string; href: string }) => void;
  errors?: { label?: string; href?: string };
  hrefOptional?: boolean;
}) {
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="sr-only">{label}</legend>
      <TextInput label={`${label} · label`} value={value.label} max={40} error={errors?.label} onChange={(v) => onChange({ ...value, label: v })} />
      <TextInput
        label={`${label} · URL`}
        value={value.href}
        placeholder="/shop/totebag or #section"
        hint={hrefOptional ? "Leave empty if the page does not exist yet" : undefined}
        error={errors?.href}
        onChange={(v) => onChange({ ...value, href: v })}
      />
    </fieldset>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-xs">
      <header className="mb-4">
        <h2 className="text-xs font-semibold tracking-wider text-neutral-500 uppercase">{title}</h2>
        {description && <p className="mt-1 text-sm text-neutral-500">{description}</p>}
      </header>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}
