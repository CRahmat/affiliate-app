import {
  getCategoriesWithProducts,
  getCategoryTiles,
  getLatestProducts,
  getBadgedProducts,
  getMostViewedProducts,
  getProductsPage,
} from "@/lib/products";
import { ShowcaseHeader } from "@/components/homepage/showcase/ShowcaseHeader";
import { ShowcaseHero } from "@/components/homepage/showcase/ShowcaseHero";
import { CategoryTiles } from "@/components/homepage/showcase/CategoryTiles";
import { ShowcaseProductGrid } from "@/components/homepage/showcase/ShowcaseProductGrid";
import { CategoryCollage } from "@/components/homepage/showcase/CategoryCollage";
import { ShowcaseCTA } from "@/components/homepage/showcase/ShowcaseCTA";
import { ShowcaseFooter } from "@/components/homepage/showcase/ShowcaseFooter";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { TrendingCarousel } from "@/components/catalog/TrendingCarousel";

type SiteSettingsData = {
  siteName: string;
  tagline: string;
  heroDescription: string;
  footerDescription: string;
  contactWhatsapp: string | null;
  contactEmail: string | null;
};

export async function ShowcaseHomepage({
  settings,
  q,
}: {
  settings: SiteSettingsData;
  q?: string;
}) {
  const categories = await getCategoriesWithProducts();

  return (
    <>
      <ShowcaseHeader siteName={settings.siteName} categories={categories} />

      <main className="w-full flex-1 bg-white">
        {q ? <SearchResults q={q} /> : <ShowcaseSections settings={settings} />}
      </main>

      <ShowcaseFooter
        siteName={settings.siteName}
        description={settings.footerDescription}
        categories={categories}
        contactWhatsapp={settings.contactWhatsapp}
        contactEmail={settings.contactEmail}
      />
    </>
  );
}

async function SearchResults({ q }: { q: string }) {
  const { items, hasMore, total } = await getProductsPage({ q, page: 1 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <ScrollReveal>
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-400">Pencarian</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-950 sm:text-4xl">
            Hasil untuk &quot;{q}&quot;
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
            {total} produk{hasMore ? "+" : ""} ditemukan.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-10">
        <ProductGrid key={q} initialItems={items} initialHasMore={hasMore} q={q} />
      </div>
    </div>
  );
}

async function ShowcaseSections({ settings }: { settings: SiteSettingsData }) {
  const [categoryTiles, latestProducts, badgedProducts, trending] = await Promise.all([
    getCategoryTiles(4),
    getLatestProducts(6),
    getBadgedProducts(6),
    getMostViewedProducts(8),
  ]);

  const heroImages = [...new Set([...trending, ...latestProducts].map((p) => p.imageUrl))].slice(0, 5);
  const ctaImageUrl = badgedProducts[0]?.imageUrl ?? latestProducts[0]?.imageUrl ?? null;

  return (
    <>
      <ShowcaseHero
        tagline={settings.tagline}
        siteName={settings.siteName}
        heroDescription={settings.heroDescription}
        heroImages={heroImages}
      />

      {trending.length > 0 && (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <TrendingCarousel products={trending} />
        </div>
      )}

      <CategoryTiles tiles={categoryTiles.slice(0, 3)} />

      <ShowcaseProductGrid
        title="Produk Terbaru"
        subtitle="Produk terbaru yang baru saja ditambahkan ke katalog kami."
        products={latestProducts}
      />

      <CategoryCollage
        title="Kategori Pilihan"
        subtitle="Jelajahi kategori favorit yang paling banyak dicari."
        tiles={categoryTiles}
      />

      <ShowcaseProductGrid
        title="Produk Pilihan"
        subtitle="Rekomendasi produk terbaik pilihan kami untukmu."
        products={badgedProducts}
      />

      <ShowcaseCTA tagline={settings.tagline} imageUrl={ctaImageUrl} />
    </>
  );
}
