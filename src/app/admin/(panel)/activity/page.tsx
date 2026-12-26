import { listAudit } from "@/lib/users/admin";

export const metadata = { title: "Aktivitas" };

const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

const TONE: Record<string, string> = {
  settings: "bg-sky-50 text-sky-700",
  product: "bg-amber-50 text-amber-700",
  category: "bg-amber-50 text-amber-700",
  user: "bg-violet-50 text-violet-700",
  auth: "bg-neutral-100 text-neutral-600",
};

export default async function ActivityPage() {
  const entries = await listAudit();
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-xl font-semibold">Aktivitas</h1>
      <p className="mb-6 text-sm text-neutral-500">200 aktivitas terakhir. Edit draft dicatat maksimal sekali per 10 menit per bagian.</p>
      <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs text-neutral-500 uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Waktu</th>
              <th className="px-4 py-3 font-medium">User</th>
              <th className="px-4 py-3 font-medium">Aktivitas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {entries.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-2 whitespace-nowrap text-neutral-500 tabular-nums">{fmt.format(e.createdAt)}</td>
                <td className="px-4 py-2 whitespace-nowrap">{e.userName ?? <span className="text-neutral-400">(dihapus)</span>}</td>
                <td className="px-4 py-2">
                  <span className={`mr-2 rounded px-1.5 py-0.5 text-[11px] font-medium ${TONE[e.action.split(".")[0]] ?? TONE.auth}`}>{e.action}</span>
                  {e.summary}
                </td>
              </tr>
            ))}
            {entries.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-neutral-500">
                  Belum ada aktivitas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
