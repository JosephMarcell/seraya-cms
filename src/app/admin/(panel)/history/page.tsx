import { RestoreButton } from "@/components/admin/RestoreButton";
import { listVersions } from "@/lib/settings/admin";

export const metadata = { title: "Riwayat versi" };

const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default async function HistoryPage() {
  const versions = await listVersions();
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-xl font-semibold">Riwayat versi</h1>
      <p className="mb-6 text-sm text-neutral-500">
        20 publish terakhir. “Pulihkan” memuat versi itu ke draft. Cek di preview, lalu Publish untuk mengembalikannya ke website.
      </p>
      <ol className="relative flex flex-col gap-3 border-l border-neutral-200 pl-5">
        {versions.map((v) => (
          <li key={v.id} className="relative rounded-lg border border-neutral-200 bg-white p-4 shadow-xs">
            <span className={`absolute top-5 -left-[26.5px] h-3 w-3 rounded-full ring-4 ring-neutral-50 ${v.live ? "bg-emerald-500" : "bg-neutral-300"}`} />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">
                  {v.publishedAt ? fmt.format(v.publishedAt) : `Versi #${v.id}`}
                  {v.live && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">Live</span>}
                </p>
                <p className="text-xs text-neutral-500">{v.publishedBy ? `oleh ${v.publishedBy}` : "oleh sistem"}</p>
              </div>
              <RestoreButton id={v.id} live={v.live} />
            </div>
            <ul className="mt-2 list-disc pl-5 text-sm text-neutral-700">
              {v.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
