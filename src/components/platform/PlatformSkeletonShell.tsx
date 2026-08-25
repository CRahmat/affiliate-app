import type { ReactNode } from "react";

/**
 * Versi indigo dari `AdminSkeletonShell` — dipakai untuk `loading.tsx` di rute `/platform`,
 * meniru layout `PlatformShell` sebelum sesi platform admin selesai diverifikasi.
 */
export function PlatformSkeletonShell({ children }: { children: ReactNode }) {
  return (
    <div className="platform-theme min-h-dvh bg-gradient-to-br from-white via-indigo-50/70 to-violet-100/50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-ink-900/8 bg-white lg:flex">
        <div className="flex items-center gap-2.5 px-5 pt-6 pb-2">
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-indigo-900/10" />
          <div className="flex flex-col gap-1.5">
            <div className="h-3 w-24 animate-pulse rounded bg-ink-900/10" />
            <div className="h-2.5 w-16 animate-pulse rounded bg-ink-900/8" />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-5 px-3 py-5">
          {/* 2 grup nav (Utama, Data Tenant) meniru NAV_GROUPS di PlatformShell — 4 item lalu 6
              item, sesuai daftar menu asli. */}
          {[4, 6].map((count, g) => (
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

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="flex items-center justify-end gap-3 border-b border-ink-900/8 bg-white px-4 py-3 sm:px-6">
          <div className="h-3 w-40 animate-pulse rounded bg-ink-900/6" />
          <div className="h-3 w-14 animate-pulse rounded bg-ink-900/6" />
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
