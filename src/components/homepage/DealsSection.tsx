import type { DealProductData } from "@/lib/products";
import { HomeSectionHeading } from "@/components/homepage/HomeSectionHeading";
import { DealCard } from "@/components/homepage/DealCard";

export function DealsSection({
  title = "Penawaran Hari Ini",
  eyebrow = "Jangan Sampai Terlewat",
  products,
}: {
  title?: string;
  eyebrow?: string;
  products: DealProductData[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <HomeSectionHeading eyebrow={eyebrow} title={title} align="center" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {products.map((product) => (
          <DealCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
