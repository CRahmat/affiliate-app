/**
 * Fallback loading boundary untuk segmen /admin di LUAR (dashboard) — saat ini cuma
 * dipakai oleh /admin/login, yang melakukan `await getSiteSettings()` sehingga bisa
 * suspend. Tanpa file ini, Next.js akan naik ke `src/app/loading.tsx` (skeleton
 * storefront publik) karena itu boundary terdekat berikutnya — jadi pengguna sempat
 * melihat shimmer FE publik sesaat sebelum halaman login admin muncul.
 */
export default function Loading() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-ink-950 px-4">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-accent-500/15 blur-3xl" />

      <div className="relative w-full max-w-sm rounded-2xl bg-cream-50 p-8 shadow-2xl shadow-black/40 ring-1 ring-white/5">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="h-12 w-12 animate-pulse rounded-2xl bg-brand-500/30" />
          <div className="h-2.5 w-24 animate-pulse rounded bg-brand-500/20" />
          <div className="h-5 w-40 animate-pulse rounded bg-ink-900/10" />
          <div className="h-3 w-52 animate-pulse rounded bg-ink-900/8" />
        </div>
        <div className="flex flex-col gap-4">
          <div className="h-10 w-full animate-pulse rounded-xl bg-ink-900/6" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-ink-900/6" />
          <div className="mt-1 h-10 w-full animate-pulse rounded-xl bg-brand-500/25" />
        </div>
      </div>
    </main>
  );
}
