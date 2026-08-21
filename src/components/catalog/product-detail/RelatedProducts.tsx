import type { ProductCardData } from "@/lib/products";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function RelatedProducts({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) return null;

  return (
    <div>
      <h2 className="text-lg font-bold text-ink-900">Produk Terkait</h2>
      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {products.map((product, index) => (
          <ScrollReveal key={product.id} delay={index * 60}>
            <ProductCard product={product} />
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
