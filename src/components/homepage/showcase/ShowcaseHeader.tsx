"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ProductSearchBox } from "@/components/catalog/ProductSearchBox";

export function ShowcaseHeader({
  siteName,
  categories,
}: {
  siteName: string;
  categories: { name: string; slug: string }[];
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/95 text-cream-100 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" onClick={() => setMobileOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-black text-ink-950">
            {siteName.charAt(0)}
          </span>
          <span className="text-lg font-extrabold tracking-tight text-white">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          <Link href="/produk" className="text-sm font-medium text-cream-100/80 transition hover:text-white">
            Semua Produk
          </Link>
          {categories.slice(0, 5).map((category) => (
            <Link
              key={category.slug}
              href={`/kategori/${encodeURIComponent(category.slug)}`}
              className="text-sm font-medium text-cream-100/80 transition hover:text-white"
            >
              {category.name}
            </Link>
          ))}
        </nav>

        <div className="hidden w-full max-w-xs lg:block">
          <ProductSearchBox variant="dark" />
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
        >
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 px-4 py-4 sm:px-6 lg:hidden">
          <ProductSearchBox variant="dark" />
          <nav className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/produk"
              onClick={() => setMobileOpen(false)}
              className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-cream-100/90 transition hover:bg-white/20"
            >
              Semua Produk
            </Link>
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/kategori/${encodeURIComponent(category.slug)}`}
                onClick={() => setMobileOpen(false)}
                className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-cream-100/90 transition hover:bg-white/20"
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
