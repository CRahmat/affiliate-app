import type { CSSProperties } from "react";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { ProductCard } from "@/components/catalog/ProductCard";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { FeaturedProductsBlockData } from "@/lib/brandBlocks";
import type { ProductCardData } from "@/lib/products";

export function FeaturedProductsBlock({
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
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      {(data.heading || data.subheading) && (
        <ScrollReveal className="mb-10 text-center">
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {products.map((product, index) => (
          <ScrollReveal key={product.id} delay={(index % 3) * 80}>
            <ProductCard product={product} />
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
