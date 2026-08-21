import Link from "next/link";
import type { Metadata } from "next";
import { getCategoriesWithProducts, getProductsPage, type ProductSortKey } from "@/lib/products";
import { getPlatformsWithProducts } from "@/lib/platforms";
import { getSiteSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/catalog/SiteHeader";
import { ProductFilterBar } from "@/components/catalog/ProductFilterBar";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Footer } from "@/components/catalog/Footer";

const SORT_KEYS: ProductSortKey[] = ["terbaru", "termurah", "termahal", "nama"];

function isSortKey(value: string | undefined): value is ProductSortKey {
  return !!value && (SORT_KEYS as string[]).includes(value);
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `Semua Produk — ${settings.siteName}`,
    description: `Jelajahi seluruh katalog produk di ${settings.siteName}, bisa difilter berdasarkan kategori dan platform.`,
    alternates: { canonical: "/produk" },
  };
}

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; platform?: string; q?: string; sort?: string }>;
}) {
  const { category, platform, q, sort } = await searchParams;
  const sortKey = isSortKey(sort) ? sort : undefined;

  const [categories, platforms, settings, { items, hasMore, total }] = await Promise.all([
    getCategoriesWithProducts(),
    getPlatformsWithProducts(),
    getSiteSettings(),
    getProductsPage({ category, platform, q, sort: sortKey, page: 1 }),
  ]);

  return (
    <>
      <SiteHeader siteName={settings.siteName} searchValue={q} />

      <main className="w-full flex-1 bg-white px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <ScrollReveal>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-400">
                {settings.tagline}
              </p>
              <h1 className="mt-3 text-3xl font-extrabold uppercase tracking-tight text-ink-950 sm:text-4xl">
                Semua Produk
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
                {q
                  ? `Hasil pencarian untuk "${q}" · ${total} produk`
                  : `${total} produk tersedia di seluruh katalog.`}
              </p>
            </div>

            <div className="mt-7 flex justify-center">
              <ProductFilterBar
                categories={categories}
                platforms={platforms}
                category={category}
                platform={platform}
                sort={sort}
              />
            </div>
          </ScrollReveal>

          <div className="mt-10">
            <ProductGrid
              key={`${category ?? ""}-${platform ?? ""}-${sort ?? ""}-${q ?? ""}`}
              initialItems={items}
              initialHasMore={hasMore}
              category={category}
              platform={platform}
              q={q}
              sort={sortKey}
            />
          </div>

          {categories.length === 0 && (
            <p className="mt-10 text-center text-sm text-ink-500">
              Belum ada produk. Masuk ke{" "}
              <Link href="/admin" className="font-medium text-ink-900 underline">
                halaman admin
              </Link>{" "}
              untuk menambahkan produk pertama.
            </p>
          )}
        </div>
      </main>

      <Footer
        siteName={settings.siteName}
        description={settings.footerDescription}
        categories={categories}
        contactWhatsapp={settings.contactWhatsapp}
        contactEmail={settings.contactEmail}
      />
    </>
  );
}
