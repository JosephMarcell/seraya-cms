"use client";

import { useState, useTransition } from "react";
import { ROLE_LABELS, type Role } from "@/lib/auth/permissions";
import { createUser, resetUserPassword, updateUser } from "@/lib/users/actions";
import { Section, Select, TextInput, Toggle } from "../fields";
import { useToast } from "../useEditor";
import { PasswordInput } from "./ChangePasswordForm";

const ROLES = [
  { value: "editor", label: "Editor" },
  { value: "admin", label: "Admin" },
] as const;

const fmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

type User = { id: string; email: string; name: string; role: Role; active: boolean; lastLoginAt: Date | null };

export function UserRow({ user, isSelf }: { user: User; isSelf: boolean }) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState({ name: user.name, role: user.role, active: user.active });
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const notify = useToast();

  const run = (fn: () => Promise<{ ok: boolean; message: string; fieldErrors?: Record<string, string> }>, after?: () => void) =>
    start(async () => {
      const result = await fn();
      setErrors(result.ok ? {} : (result.fieldErrors ?? {}));
      notify(result.ok ? "success" : "error", result.message);
      if (result.ok) after?.();
    });

  return (
    <div className={`rounded-lg border border-neutral-200 bg-white shadow-xs ${user.active ? "" : "opacity-60"}`}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">
            {user.name} {isSelf && <span className="text-xs font-normal text-neutral-500">(you)</span>}
          </span>
          <span className="block truncate text-xs text-neutral-500">
            {user.email} · {user.lastLoginAt ? `last sign-in ${fmt.format(user.lastLoginAt)}` : "never signed in"}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {!user.active && <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs">Inactive</span>}
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${user.role === "admin" ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-700"}`}>
            {ROLE_LABELS[user.role]}
          </span>
          <span className="text-neutral-400">{open ? "▴" : "▾"}</span>
        </span>
      </button>
      {open && (
        <div className="flex flex-col gap-4 border-t border-neutral-100 p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextInput label="Name" value={v.name} max={60} error={errors.name} onChange={(name) => setV({ ...v, name })} />
            <Select label="Role" value={v.role} options={ROLES} onChange={(role) => setV({ ...v, role })} />
          </div>
          {!isSelf && <Toggle label="Active account" hint="Inactive users are signed out immediately and cannot sign in" checked={v.active} onChange={(active) => setV({ ...v, active })} />}
          <button
            type="button"
            disabled={pending}
            onClick={() => run(() => updateUser(user.id, v))}
            className="w-fit rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40"
          >
            Save
          </button>
          <div className="flex flex-col gap-2 border-t border-neutral-100 pt-4">
            <PasswordInput label="New password" value={password} error={errors.password} hint="At least 10 characters" onChange={setPassword} />
            <button
              type="button"
              disabled={pending || !password}
              onClick={() => run(() => resetUserPassword(user.id, { password }), () => setPassword(""))}
              className="w-fit rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium hover:bg-neutral-50 disabled:opacity-40"
            >
              Reset password
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CreateUserForm() {
  const empty = { email: "", name: "", role: "editor" as Role, password: "" };
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const notify = useToast();

  return (
    <Section title="Add user">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput label="Name" value={v.name} max={60} error={errors.name} onChange={(name) => setV({ ...v, name })} />
        <TextInput label="Email" value={v.email} error={errors.email} onChange={(email) => setV({ ...v, email })} />
        <Select label="Role" value={v.role} options={ROLES} onChange={(role) => setV({ ...v, role })} />
        <PasswordInput label="Initial password" value={v.password} error={errors.password} hint="At least 10 characters. Ask the user to change it in My Account." onChange={(password) => setV({ ...v, password })} />
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const result = await createUser(v);
            setErrors(result.ok ? {} : (result.fieldErrors ?? {}));
            notify(result.ok ? "success" : "error", result.message);
            if (result.ok) setV(empty);
          })
        }
        className="w-fit rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700 disabled:opacity-40"
      >
        {pending ? "Saving…" : "Add user"}
      </button>
    </Section>
  );
}
