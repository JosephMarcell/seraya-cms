/**
 * Placeholder for admin pages. Used by each segment's loading.tsx so client
 * navigations inside the admin show this instantly while the session and
 * database reads stream in (instant navigation, see docs/guides/instant-navigation).
 */
export function AdminSkeleton({ columns = 1 }: { columns?: 1 | 2 }) {
  return (
    <div aria-busy="true" aria-label="Memuat" className="mx-auto max-w-5xl motion-safe:animate-pulse">
      <div className="mb-6 h-7 w-48 rounded bg-neutral-200" />
      <div className={`grid gap-6 ${columns === 2 ? "lg:grid-cols-[280px_1fr]" : ""}`}>
        {Array.from({ length: columns }, (_, i) => (
          <div key={i} className="flex flex-col gap-4 rounded-lg border border-neutral-200 bg-white p-5">
            <div className="h-3 w-24 rounded bg-neutral-200" />
            {Array.from({ length: 4 }, (_, j) => (
              <div key={j} className="flex flex-col gap-2">
                <div className="h-3 w-32 rounded bg-neutral-100" />
                <div className="h-9 w-full rounded-md bg-neutral-100" />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
