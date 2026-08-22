"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50 px-6 text-center">
          <h1 className="text-2xl font-bold text-ink-900">Situs ini belum bisa diakses</h1>
          <p className="max-w-sm text-sm text-ink-500">
            Domain ini belum terhubung ke toko manapun, atau terjadi kesalahan sementara. Coba lagi
            beberapa saat lagi.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-ink-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-85"
          >
            Coba Lagi
          </button>
        </div>
      </body>
    </html>
  );
}
