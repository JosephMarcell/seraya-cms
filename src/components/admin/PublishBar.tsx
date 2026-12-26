import { can } from "@/lib/auth/permissions";
import { getAdminSettings } from "@/lib/settings/admin";
import { PublishActions } from "./PublishActions";

const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

/** Draft / published status and the Preview · Discard · Publish actions. */
export async function PublishBar() {
  const state = await getAdminSettings();
  const published = state.publishedAt
    ? `Terakhir publish ${fmt.format(state.publishedAt)}${state.publishedBy ? ` oleh ${state.publishedBy}` : ""}`
    : "Belum pernah publish";
  return (
    <div className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-neutral-200 bg-white/95 px-4 py-2 backdrop-blur lg:min-h-16 lg:px-8">
      <div className="flex min-w-0 flex-col text-sm">
        <span className="flex items-center gap-2 font-medium">
          <span className={`h-2 w-2 shrink-0 rounded-full ${state.unpublished ? "bg-amber-500" : "bg-emerald-500"}`} />
          {state.unpublished ? "Draft belum dipublish" : "Website sesuai draft"}
        </span>
        <span className="truncate text-xs text-neutral-500" title={state.pendingChanges.join("; ")}>
          {state.unpublished ? `Berubah: ${state.pendingChanges.join("; ")}` : published}
        </span>
      </div>
      <PublishActions unpublished={state.unpublished} changes={state.pendingChanges} canPublish={can(state.user.role, "settings.publish")} />
    </div>
  );
}
