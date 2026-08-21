import Link from "next/link";
import { getCategoriesWithProducts, getProductsPage, getMostViewedProducts } from "@/lib/products";
import { CategoryFilter } from "@/components/catalog/CategoryFilter";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { SiteHeader } from "@/components/catalog/SiteHeader";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { TrendingCarousel } from "@/components/catalog/TrendingCarousel";
import { Footer } from "@/components/catalog/Footer";

type SiteSettingsData = {
  siteName: string;
  tagline: string;
  heroDescription: string;
  footerDescription: string;
  contactWhatsapp: string | null;
  contactEmail: string | null;
};

export async function MinimalHomepage({
  settings,
  q,
}: {
  settings: SiteSettingsData;
  q?: string;
}) {
  const [categories, { items, hasMore }, trending] = await Promise.all([
    getCategoriesWithProducts(),
    getProductsPage({ q, page: 1 }),
    q ? Promise.resolve([]) : getMostViewedProducts(8),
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
                Produk Kami
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
                {q
                  ? `Hasil pencarian untuk "${q}" · ${items.length}${hasMore ? "+" : ""} produk`
                  : settings.heroDescription}
              </p>
            </div>

            <div className="mt-7">
              <CategoryFilter categories={categories} />
            </div>
          </ScrollReveal>

          {!q && trending.length > 0 && (
            <div className="mt-10">
              <TrendingCarousel products={trending} />
            </div>
          )}

          <div className="mt-10">
            <ProductGrid
              key={q ?? "all"}
              initialItems={items}
              initialHasMore={hasMore}
              q={q}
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
