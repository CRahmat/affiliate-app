"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Plus, Star, X } from "lucide-react";
import type { ProductCardData } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { WishlistButton } from "@/components/catalog/WishlistButton";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

export function SarabMenu({
  products,
  categories,
}: {
  products: ProductCardData[];
  categories: { name: string; slug: string }[];
}) {
  const [activeCategory, setActiveCategory] = useState("");
  const [selected, setSelected] = useState<ProductCardData | null>(null);

  if (products.length === 0) return null;

  const filtered = activeCategory
    ? products.filter((p) => p.category.slug === activeCategory)
    : products;

  return (
    <section id="menu" className="bg-cream-100 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading script="What's Cooking" title="Menu Andalan" highlight="Kami" />

        {categories.length > 0 && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeCategory === "" ? "bg-brand-600 text-white" : "bg-white text-ink-700 shadow-sm hover:bg-brand-50"
              }`}
            >
              Semua
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setActiveCategory(c.slug)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  activeCategory === c.slug ? "bg-brand-600 text-white" : "bg-white text-ink-700 shadow-sm hover:bg-brand-50"
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, i) => (
            <ScrollReveal key={product.id} delay={(i % 6) * 60}>
              <div className="group flex overflow-hidden rounded-2xl bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="relative w-2/5 shrink-0">
                  <div className="relative h-full min-h-[140px] w-full">
                    <Image src={product.imageUrl} alt={product.name} fill sizes="200px" className="object-cover" />
                  </div>
                  {product.badge && (
                    <span className="absolute left-2 top-2 rounded-full bg-brand-600 px-2.5 py-1 text-[10px] font-bold text-white">
                      {product.badge}
                    </span>
                  )}
                  <div className="absolute right-2 top-2">
                    <WishlistButton productId={product.id} />
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-1 p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">
                    {product.category.name}
                  </p>
                  <h3 className="font-display text-base font-bold leading-snug text-ink-950">{product.name}</h3>

                  <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-ink-950">{formatPrice(product.price)}</span>
                        {product.compareAtPrice && (
                          <span className="text-[11px] text-ink-400 line-through">
                            {formatPrice(product.compareAtPrice)}
                          </span>
                        )}
                      </div>
                      {product.ratingAverage !== null && (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-ink-500">
                          <Star size={10} className="fill-accent-400 text-accent-400" />
                          {product.ratingAverage.toFixed(1)} ({product.ratingCount})
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(product)}
                      aria-label="Lihat detail"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/produk"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5"
          >
            Lihat Semua Menu <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/70 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Tutup"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-sm"
            >
              <X size={16} />
            </button>
            <div className="relative aspect-[16/10] w-full">
              <Image src={selected.imageUrl} alt={selected.name} fill sizes="500px" className="object-cover" />
            </div>
            <div className="p-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                {selected.category.name}
              </p>
              <h3 className="font-display mt-1 text-xl font-bold text-ink-950">{selected.name}</h3>
              {selected.ratingAverage !== null && (
                <span className="mt-1.5 flex items-center gap-1 text-sm font-semibold text-ink-700">
                  <Star size={13} className="fill-accent-400 text-accent-400" />
                  {selected.ratingAverage.toFixed(1)} ({selected.ratingCount} ulasan)
                </span>
              )}
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-ink-950">{formatPrice(selected.price)}</span>
                {selected.compareAtPrice && (
                  <span className="text-sm text-ink-400 line-through">{formatPrice(selected.compareAtPrice)}</span>
                )}
              </div>
              <Link
                href={`/produk/${selected.slug}`}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 py-3 text-sm font-bold text-white transition hover:opacity-90"
              >
                Lihat Detail &amp; Pesan <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
