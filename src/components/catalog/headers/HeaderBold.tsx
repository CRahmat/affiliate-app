export function HeaderBold({ siteName, accent }: { siteName: string; accent: string }) {
  return (
    <header className="border-b border-ink-900/10 bg-white">
      <div
        className="px-4 py-1.5 text-center text-[11px] font-semibold tracking-wide text-white"
        style={{ backgroundColor: accent }}
      >
        Promo spesial minggu ini — cek sekarang
      </div>
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-4 py-5 text-center sm:px-6">
        <span className="text-2xl font-black tracking-tight text-ink-950">{siteName}</span>
        <nav className="flex items-center gap-6 text-xs font-semibold uppercase tracking-widest text-ink-500">
          <span>Beranda</span>
          <span>Merek</span>
          <span>Kontak</span>
        </nav>
      </div>
    </header>
  );
}
