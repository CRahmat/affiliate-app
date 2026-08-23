import { Crown } from "lucide-react";

export function HeaderClassic({ siteName, accent }: { siteName: string; accent: string }) {
  return (
    <header className="border-b border-ink-900/10 bg-cream-50/90">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full text-white"
            style={{ backgroundColor: accent }}
          >
            <Crown size={16} />
          </span>
          <span className="text-xl font-bold tracking-tight text-ink-950">{siteName}</span>
        </div>

        <nav className="hidden items-center gap-8 text-sm font-medium tracking-wide text-ink-700 sm:flex">
          <span>Beranda</span>
          <span>Merek</span>
        </nav>

        <span
          className="hidden shrink-0 rounded-full px-5 py-2 text-sm font-semibold text-white sm:inline-flex"
          style={{ backgroundColor: accent }}
        >
          Jelajahi
        </span>
      </div>
    </header>
  );
}
