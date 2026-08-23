import type { Metadata } from "next";
import { getProductsPage } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/catalog/SiteHeader";
import { Footer } from "@/components/catalog/Footer";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `Semua Produk — ${settings.siteName}`,
    description: `Jelajahi semua produk pilihan di ${settings.siteName}.`,
    alternates: { canonical: "/produk" },
  };
}

export default async function AllProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const [settings, page] = await Promise.all([getSiteSettings(), getProductsPage({ q, page: 1 })]);

  return (
    <div className="storefront-theme contents">
      <SiteHeader siteName={settings.siteName} tagline={settings.tagline} />

      <main className="w-full flex-1 bg-cream-100 px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <ScrollReveal>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-brand-500">
                {q ? "Hasil Pencarian" : "Katalog"}
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink-950 sm:text-4xl">
                {q ? `"${q}"` : "Semua Produk"}
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
                {q
                  ? `${page.total} produk${page.hasMore ? "+" : ""} ditemukan.`
                  : "Semua produk dari seluruh merek kami, dalam satu tempat."}
              </p>
            </div>
          </ScrollReveal>

          <div className="mt-10">
            <ProductGrid key={q ?? "all"} initialItems={page.items} initialHasMore={page.hasMore} q={q} />
          </div>
        </div>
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
