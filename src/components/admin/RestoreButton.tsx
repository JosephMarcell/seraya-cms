"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { restoreVersion } from "@/lib/settings/actions";
import { useToast } from "./useEditor";

export function RestoreButton({ id, live }: { id: number; live: boolean }) {
  const [pending, start] = useTransition();
  const notify = useToast();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        const text = live
          ? "Ganti draft dengan versi live ini? Perubahan draft yang belum dipublish akan hilang."
          : "Muat versi ini ke draft? Perubahan draft yang belum dipublish akan hilang.";
        if (!confirm(text)) return;
        start(async () => {
          const result = await restoreVersion(id);
          notify(result.ok ? "success" : "error", result.message);
          if (result.ok) router.push("/admin/settings/home");
        });
      }}
      className="shrink-0 rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-800 hover:bg-neutral-50 disabled:opacity-50"
    >
      {pending ? "Memulihkan…" : "Pulihkan ke draft"}
    </button>
  );
}
