/** Kerangka sidebar statis (tanpa data admin) — dipakai sebagai fallback `<Suspense>` di
 * `AdminShell` selama sesi admin (privilege-nya) belum selesai di-resolve. */
export function AdminSidebarSkeleton() {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-ink-900/8 bg-white lg:flex">
      <div className="flex items-center gap-2.5 px-5 pt-6 pb-2">
        <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-ink-900/10" />
        <div className="flex flex-col gap-1.5">
          <div className="h-3 w-24 animate-pulse rounded bg-ink-900/10" />
          <div className="h-2.5 w-16 animate-pulse rounded bg-ink-900/8" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-5 px-3 py-5">
        {/* 3 grup nav (Utama, Katalog, Pengaturan) meniru NAV_GROUPS di AdminShell — jumlah item
            per grup (2, 3, 4) mengikuti daftar menu asli, bukan angka acak. */}
        {[2, 3, 4].map((count, g) => (
          <div key={g} className="flex flex-col gap-2">
            <div className="h-2.5 w-16 animate-pulse rounded bg-ink-900/8" />
            <div className="flex flex-col gap-0.5">
              {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="h-9 animate-pulse rounded-xl bg-ink-900/6" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

/** Kerangka header statis — sama alasannya dengan `AdminSidebarSkeleton`. */
export function AdminHeaderSkeleton() {
  return (
    <header className="flex items-center gap-3 border-b border-ink-900/8 bg-white px-4 py-3 sm:px-6">
      <div className="hidden h-9 flex-1 animate-pulse rounded-xl bg-ink-900/6 sm:block sm:max-w-sm" />
      <div className="flex-1 sm:hidden" />
      <div className="hidden h-9 w-32 shrink-0 animate-pulse rounded-xl bg-ink-900/6 sm:block" />
      <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-ink-900/6" />
      <div className="h-9 w-9 shrink-0 animate-pulse rounded-full bg-ink-900/6" />
    </header>
  );
}
