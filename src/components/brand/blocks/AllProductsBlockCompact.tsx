import type { CSSProperties } from "react";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { AllProductsBlockData } from "@/lib/brandBlocks";
import type { ProductCardData } from "@/lib/products";

export function AllProductsBlockCompact({
  data,
  theme,
  brandSlug,
  page,
  style,
}: {
  data: AllProductsBlockData;
  theme: CategoryTheme;
  brandSlug: string;
  page: { items: ProductCardData[]; hasMore: boolean; total: number } | null;
  categories: { name: string; slug: string }[];
  style?: CSSProperties;
}) {
  if (!page || page.items.length === 0) return null;

  return (
    <section className="px-6 py-10 sm:px-10 sm:py-14">
      {(data.heading || data.subheading) && (
        <ScrollReveal className="mb-6 flex items-center justify-between gap-4">
          <div>
            <Eyebrow theme={theme}>Koleksi</Eyebrow>
            {data.heading && (
              <h2 className="mt-3 text-xl font-extrabold tracking-tight text-ink-950 sm:text-2xl" style={style}>
                {data.heading}
              </h2>
            )}
            {data.subheading && (
              <p className="mt-1 text-sm text-ink-500" style={style}>
                {data.subheading}
              </p>
            )}
          </div>
        </ScrollReveal>
      )}

      <ProductGrid
        key={brandSlug}
        initialItems={page.items}
        initialHasMore={page.hasMore}
        brand={brandSlug}
      />
    </section>
  );
}
