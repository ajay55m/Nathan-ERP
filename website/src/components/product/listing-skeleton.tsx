export function ListingSkeleton() {
  return (
    <div className="container-page py-8">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <div className="hidden h-[520px] animate-pulse rounded-2xl bg-slate-100 lg:block" />
        <div>
          <div className="mb-4 h-16 animate-pulse rounded-2xl bg-slate-100" />
          <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border">
                <div className="aspect-square animate-pulse bg-slate-100" />
                <div className="space-y-2 p-4">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
                  <div className="h-9 animate-pulse rounded-lg bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
