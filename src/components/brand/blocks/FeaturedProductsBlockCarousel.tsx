import type { CSSProperties } from "react";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { FeaturedProductsBlockData } from "@/lib/brandBlocks";
import type { ProductCardData } from "@/lib/products";

export function FeaturedProductsBlockCarousel({
  data,
  theme,
  products,
  style,
}: {
  data: FeaturedProductsBlockData;
  theme: CategoryTheme;
  products: ProductCardData[];
  style?: CSSProperties;
}) {
  if (products.length === 0) return null;

  return (
    <section className="py-14 sm:py-20">
      {(data.heading || data.subheading) && (
        <ScrollReveal className="mb-8 px-6 text-center sm:px-10">
          <Eyebrow theme={theme}>Produk Unggulan</Eyebrow>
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

      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-2 sm:px-10">
        {products.map((product, index) => (
          <ScrollReveal
            key={product.id}
            delay={(index % 3) * 80}
            className="w-[70%] shrink-0 snap-start sm:w-[38%] lg:w-[28%]"
          >
            <ProductCard product={product} />
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
