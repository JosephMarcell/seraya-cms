"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { discardDraft, publishSettings } from "@/lib/settings/actions";
import { useToast } from "./useEditor";

export function PublishActions({ unpublished, changes, canPublish }: { unpublished: boolean; changes: string[]; canPublish: boolean }) {
  const [pending, start] = useTransition();
  const notify = useToast();
  const router = useRouter();

  const run = (action: () => Promise<{ ok: boolean; message: string }>, confirmText: string) => {
    if (!confirm(confirmText)) return;
    start(async () => {
      const result = await action();
      notify(result.ok ? "success" : "error", result.message);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-2">
      <a
        href="/preview"
        target="_blank"
        rel="noopener"
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
      >
        Open preview ↗
      </a>
      <button
        type="button"
        disabled={!unpublished || pending}
        onClick={() => run(discardDraft, "Discard all draft changes and revert to the live version?")}
        className="rounded-md px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 disabled:opacity-40"
      >
        Discard draft
      </button>
      <button
        type="button"
        disabled={!unpublished || pending || !canPublish}
        title={canPublish ? undefined : "Only admins can publish"}
        onClick={() =>
          run(publishSettings, `Publish these changes? They will go live for all visitors immediately.\n\n• ${changes.join("\n• ")}`)
        }
        className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:opacity-40"
      >
        {pending ? "Publishing…" : canPublish ? "Publish" : "Publish (admin)"}
      </button>
    </div>
  );
}
