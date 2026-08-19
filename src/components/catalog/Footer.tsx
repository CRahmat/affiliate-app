export function Footer() {
  return (
    <footer className="mt-auto border-t border-ink-900/10 bg-ink-950 text-cream-100">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-lg font-extrabold tracking-tight text-white">Affiliate App</p>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cream-100/70">
          Halaman ini berisi tautan affiliate ke Shopee dan TikTok Shop. Jika kamu membeli
          produk melalui tautan di halaman ini, kami bisa mendapatkan komisi tanpa biaya
          tambahan untukmu. Harga dan ketersediaan produk mengikuti data terbaru di masing-masing
          marketplace.
        </p>
        <p className="mt-6 text-xs text-cream-100/40">
          © {new Date().getFullYear()} Affiliate App. Semua tautan mengarah ke platform pihak
          ketiga.
        </p>
      </div>
    </footer>
  );
}
