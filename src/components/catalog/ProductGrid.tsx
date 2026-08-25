"use client";

import { useState, useTransition } from "react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { loadMoreProductsAction } from "@/app/actions";
import type { ProductCardData, ProductSortKey } from "@/lib/products";

export function ProductGrid({
  initialItems,
  initialHasMore,
  category,
  platform,
  pageSlug,
  q,
  sort,
}: {
  initialItems: ProductCardData[];
  initialHasMore: boolean;
  category?: string;
  platform?: string;
  pageSlug?: string;
  q?: string;
  sort?: ProductSortKey;
}) {
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  function handleLoadMore() {
    startTransition(async () => {
      const nextPage = page + 1;
      const result = await loadMoreProductsAction(category, nextPage, q, platform, sort, pageSlug);
      setItems((prev) => [...prev, ...result.items]);
      setHasMore(result.hasMore);
      setPage(nextPage);
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-cream-50 p-12 text-center text-ink-500">
        {q ? `Tidak ada produk yang cocok dengan "${q}".` : "Belum ada produk yang cocok dengan filter ini."}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
        {items.map((product, index) => (
          <ScrollReveal key={product.id} delay={(index % 6) * 60}>
            <ProductCard product={product} />
          </ScrollReveal>
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isPending}
            className="rounded-full bg-ink-950 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
          >
            {isPending ? "Memuat..." : "Muat Lebih Banyak"}
          </button>
        </div>
      )}
    </div>
  );
}
