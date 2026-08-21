import Link from "next/link";
import { ProductSearchBox } from "@/components/catalog/ProductSearchBox";

export function SiteHeader({ siteName, searchValue }: { siteName: string; searchValue?: string }) {
  return (
    <header className="border-b border-ink-900/8 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-950 text-sm font-black text-white">
            {siteName.charAt(0)}
          </span>
          <span className="text-lg font-extrabold tracking-tight text-ink-950">{siteName}</span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          <nav className="flex items-center gap-5">
            <Link href="/produk" className="shrink-0 text-sm font-medium text-ink-500 transition hover:text-ink-900">
              Semua Produk
            </Link>
            <Link href="/kategori" className="shrink-0 text-sm font-medium text-ink-500 transition hover:text-ink-900">
              Kategori
            </Link>
          </nav>
          <div className="w-64 shrink-0">
            <ProductSearchBox defaultValue={searchValue} />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-ink-900/8 px-4 py-3 lg:hidden">
        <Link href="/produk" className="shrink-0 text-sm font-medium text-ink-500">
          Produk
        </Link>
        <Link href="/kategori" className="shrink-0 text-sm font-medium text-ink-500">
          Kategori
        </Link>
        <div className="min-w-0 flex-1">
          <ProductSearchBox defaultValue={searchValue} />
        </div>
      </div>
    </header>
  );
}
