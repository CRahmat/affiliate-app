import type { ProductCardData } from "@/lib/products";
import { HomeSectionHeading } from "@/components/homepage/HomeSectionHeading";
import { MiniProductCard } from "@/components/homepage/MiniProductCard";

export function BestSellingSection({
  title = "Produk Terlaris",
  eyebrow = "Favorit Pengunjung",
  products,
}: {
  title?: string;
  eyebrow?: string;
  products: ProductCardData[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <HomeSectionHeading eyebrow={eyebrow} title={title} align="center" />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {products.map((product) => (
          <MiniProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
