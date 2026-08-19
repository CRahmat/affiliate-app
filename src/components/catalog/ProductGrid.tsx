"use client";

import { useState, useTransition } from "react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { loadMoreProductsAction } from "@/app/actions";
import type { ProductCardData } from "@/lib/products";

export function ProductGrid({
  initialItems,
  initialHasMore,
  category,
}: {
  initialItems: ProductCardData[];
  initialHasMore: boolean;
  category?: string;
}) {
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [page, setPage] = useState(1);
  const [isPending, startTransition] = useTransition();

  function handleLoadMore() {
    startTransition(async () => {
      const nextPage = page + 1;
      const result = await loadMoreProductsAction(category, nextPage);
      setItems((prev) => [...prev, ...result.items]);
      setHasMore(result.hasMore);
      setPage(nextPage);
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-cream-50 p-12 text-center text-ink-500">
        Belum ada produk di kategori ini.
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isPending}
            className="rounded-xl bg-ink-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Memuat..." : "Muat Lebih Banyak"}
          </button>
        </div>
      )}
    </div>
  );
}
