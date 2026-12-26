"use client";

import { useId, useState, useTransition } from "react";
import { changeOwnPassword } from "@/lib/users/actions";
import { Field, inputClass, Section } from "../fields";
import { useToast } from "../useEditor";

export function PasswordInput({
  label,
  value,
  onChange,
  error,
  autoComplete = "new-password",
  hint,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <Field label={label} error={error} hint={hint} htmlFor={id}>
      <input id={id} type="password" autoComplete={autoComplete} value={value} aria-invalid={error ? true : undefined} className={inputClass} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function ChangePasswordForm() {
  const [v, setV] = useState({ current: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const notify = useToast();

  return (
    <Section title="Ganti password">
      <PasswordInput label="Password lama" autoComplete="current-password" value={v.current} error={errors.current} onChange={(current) => setV({ ...v, current })} />
      <PasswordInput label="Password baru" value={v.password} error={errors.password} hint="Minimal 10 karakter" onChange={(password) => setV({ ...v, password })} />
      <PasswordInput label="Ulangi password baru" value={v.confirm} error={errors.confirm} onChange={(confirm) => setV({ ...v, confirm })} />
      <button
        type="button"
        disabled={pending || !v.current || !v.password}
        onClick={() =>
          start(async () => {
            const result = await changeOwnPassword(v);
            setErrors(result.ok ? {} : (result.fieldErrors ?? {}));
            notify(result.ok ? "success" : "error", result.message);
            if (result.ok) setV({ current: "", password: "", confirm: "" });
          })
        }
        className="w-fit rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40"
      >
        {pending ? "Menyimpan…" : "Ganti password"}
      </button>
    </Section>
  );
}
