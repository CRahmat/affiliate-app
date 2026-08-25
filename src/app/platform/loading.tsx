/**
 * Fallback loading boundary untuk segmen /platform di LUAR (dashboard) — saat ini
 * cuma dipakai oleh /platform/login. Tanpa file ini, Next.js akan naik ke
 * `src/app/loading.tsx` (skeleton storefront publik) karena itu boundary terdekat
 * berikutnya — jadi pengguna sempat melihat shimmer FE publik alih-alih tema
 * platform (indigo) sesaat sebelum halaman login muncul.
 */
export default function Loading() {
  return (
    <main className="platform-theme relative flex min-h-dvh items-center justify-center overflow-hidden bg-ink-950 px-4">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />

      <div className="relative w-full max-w-sm rounded-2xl bg-cream-50 p-8 shadow-2xl shadow-black/40 ring-1 ring-white/5">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="h-12 w-12 animate-pulse rounded-2xl bg-indigo-500/30" />
          <div className="h-2.5 w-28 animate-pulse rounded bg-indigo-500/20" />
          <div className="h-5 w-44 animate-pulse rounded bg-ink-900/10" />
          <div className="h-3 w-56 animate-pulse rounded bg-ink-900/8" />
        </div>
        <div className="flex flex-col gap-4">
          <div className="h-10 w-full animate-pulse rounded-xl bg-ink-900/6" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-ink-900/6" />
          <div className="mt-1 h-10 w-full animate-pulse rounded-xl bg-indigo-500/25" />
        </div>
      </div>
    </main>
  );
}
