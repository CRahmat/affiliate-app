import Link from "next/link";
import { getCategories, getProductsPage } from "@/lib/products";
import { CategoryFilter } from "@/components/catalog/CategoryFilter";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { Footer } from "@/components/catalog/Footer";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [categories, { items, hasMore }] = await Promise.all([
    getCategories(),
    getProductsPage({ category, page: 1 }),
  ]);

  return (
    <>
      <header className="relative overflow-hidden bg-ink-950 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-400">
            Kurasi Belanja Harian
          </p>
          <h1 className="mt-3 max-w-xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Affiliate App
          </h1>
          <p className="mt-3 max-w-md text-sm text-cream-100/70 sm:text-base">
            Produk pilihan dari Shopee & TikTok Shop, dikurasi supaya kamu nggak perlu
            scroll lama-lama.
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6">
          <CategoryFilter categories={categories} active={category} />
        </div>

        <ProductGrid
          key={category ?? "all"}
          initialItems={items}
          initialHasMore={hasMore}
          category={category}
        />

        {categories.length === 0 && (
          <p className="mt-10 text-center text-sm text-ink-500">
            Belum ada produk. Masuk ke{" "}
            <Link href="/admin" className="font-medium text-brand-600 underline">
              halaman admin
            </Link>{" "}
            untuk menambahkan produk pertama.
          </p>
        )}
      </main>

      <Footer />
    </>
  );
}
