import {
  getMostViewedProducts,
  getDealsOfTheDay,
  getBrandsWithProducts,
  getFeaturedReviews,
  getLatestProducts,
} from "@/lib/products";
import type { SiteSettingsData } from "@/lib/settings";
import { getCategoryThemeMap } from "@/lib/categoryThemes";
import { Footer } from "@/components/catalog/Footer";
import { HeroSection } from "@/components/homepage/HeroSection";
import { BestSellingSection } from "@/components/homepage/BestSellingSection";
import { BrandStripSection } from "@/components/homepage/BrandStripSection";
import { DealsSection } from "@/components/homepage/DealsSection";
import { NewsletterSection } from "@/components/homepage/NewsletterSection";
import { GallerySection } from "@/components/homepage/GallerySection";
import { TestimonialsSection } from "@/components/homepage/TestimonialsSection";

const FEATURED_BRAND_COUNT = 8;

export async function FurnitureHome({ settings }: { settings: SiteSettingsData }) {
  const [brands, bestSelling, deals, latest, reviews, themeMap] = await Promise.all([
    getBrandsWithProducts(),
    getMostViewedProducts(4),
    getDealsOfTheDay(4),
    getLatestProducts(4),
    getFeaturedReviews(4),
    getCategoryThemeMap(),
  ]);

  const spotlight = bestSelling[0] ?? latest[0] ?? null;
  const ctaImageUrl = deals[0]?.imageUrl ?? bestSelling[0]?.imageUrl ?? null;
  const galleryItems = latest.map((p) => ({ slug: p.slug, name: p.name, imageUrl: p.imageUrl }));
  const isEmpty = brands.length === 0 && bestSelling.length === 0 && latest.length === 0;

  return (
    <div className="storefront-theme contents">
      <main className="w-full flex-1 bg-cream-100">
        <HeroSection
          siteName={settings.siteName}
          heading={settings.tagline}
          description={settings.heroDescription}
          spotlight={spotlight}
        />

        <BestSellingSection products={bestSelling} />

        <BrandStripSection
          brands={brands.slice(0, FEATURED_BRAND_COUNT)}
          totalCount={brands.length}
          themeMap={themeMap}
        />

        <DealsSection products={deals} />

        <NewsletterSection imageUrl={ctaImageUrl} />

        <GallerySection items={galleryItems} />

        <TestimonialsSection reviews={reviews} />

        {isEmpty && (
          <p className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-ink-500 sm:px-6">
            Belum ada produk. Masuk ke halaman admin untuk menambahkan merek dan produk pertama.
          </p>
        )}
      </main>

      <Footer
        siteName={settings.siteName}
        description={settings.footerDescription}
        contactWhatsapp={settings.contactWhatsapp}
        contactEmail={settings.contactEmail}
      />
    </div>
  );
}
