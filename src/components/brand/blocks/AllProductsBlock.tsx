"use client";

import { useState, useTransition, type CSSProperties } from "react";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";
import { loadMoreProductsAction } from "@/app/actions";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { AllProductsBlockData } from "@/lib/brandBlocks";
import type { ProductCardData } from "@/lib/products";

export function AllProductsBlock({
  data,
  theme,
  brandSlug,
  page,
  categories,
  style,
}: {
  data: AllProductsBlockData;
  theme: CategoryTheme;
  brandSlug: string;
  page: { items: ProductCardData[]; hasMore: boolean; total: number } | null;
  categories: { name: string; slug: string }[];
  style?: CSSProperties;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [items, setItems] = useState(page?.items ?? []);
  const [hasMore, setHasMore] = useState(page?.hasMore ?? false);
  const [isPending, startTransition] = useTransition();

  if (!page || page.items.length === 0) return null;

  function handleFilter(categorySlug: string) {
    setActiveCategory(categorySlug);
    startTransition(async () => {
      const result = await loadMoreProductsAction(
        categorySlug || undefined,
        1,
        undefined,
        undefined,
        undefined,
        brandSlug
      );
      setItems(result.items);
      setHasMore(result.hasMore);
    });
  }

  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      {(data.heading || data.subheading) && (
        <ScrollReveal className="mb-10 text-center">
          <Eyebrow theme={theme}>Koleksi Lengkap</Eyebrow>
          {data.heading && (
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl" style={style}>
              {data.heading}
            </h2>
          )}
          {data.subheading && (
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-500" style={style}>
              {data.subheading}
            </p>
          )}
        </ScrollReveal>
      )}

      {categories.length > 0 && (
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => handleFilter("")}
            className="shrink-0 rounded-full px-4 py-2 text-sm font-medium transition"
            style={
              activeCategory === ""
                ? { backgroundColor: theme.accent, color: "#fff" }
                : { backgroundColor: "#fff", color: "var(--color-ink-700)", boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.1)" }
            }
          >
            Semua
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => handleFilter(category.slug)}
              className="shrink-0 rounded-full px-4 py-2 text-sm font-medium transition"
              style={
                activeCategory === category.slug
                  ? { backgroundColor: theme.accent, color: "#fff" }
                  : { backgroundColor: "#fff", color: "var(--color-ink-700)", boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.1)" }
              }
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      <div className={isPending ? "opacity-60 transition-opacity" : "transition-opacity"}>
        <ProductGrid
          key={`${brandSlug}-${activeCategory}`}
          initialItems={items}
          initialHasMore={hasMore}
          brand={brandSlug}
          category={activeCategory || undefined}
        />
      </div>
    </section>
  );
}
