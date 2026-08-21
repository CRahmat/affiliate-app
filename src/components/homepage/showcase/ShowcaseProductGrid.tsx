import Link from "next/link";
import type { ShowcaseCardData } from "@/lib/products";
import { ShowcaseProductCard } from "@/components/homepage/showcase/ShowcaseProductCard";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function ShowcaseProductGrid({
  title,
  subtitle,
  products,
}: {
  title: string;
  subtitle: string;
  products: ShowcaseCardData[];
}) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <ScrollReveal>
        <div className="mx-auto max-w-lg text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">{title}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">{subtitle}</p>
        </div>
      </ScrollReveal>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {products.map((product, index) => (
          <ScrollReveal key={product.id} delay={(index % 6) * 60}>
            <ShowcaseProductCard product={product} />
          </ScrollReveal>
        ))}
      </div>

      <div className="mt-10 flex justify-center">
        <Link
          href="/produk"
          className="rounded-full border border-ink-900/15 px-6 py-3 text-sm font-semibold text-ink-900 transition hover:border-ink-900/30 hover:bg-neutral-50"
        >
          Lihat Semua Produk
        </Link>
      </div>
    </section>
  );
}
