import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getBrandsWithProducts } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { getCategoryThemeMap, pickCategoryTheme } from "@/lib/categoryThemes";
import { SiteHeader } from "@/components/catalog/SiteHeader";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Footer } from "@/components/catalog/Footer";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `Merek — ${settings.siteName}`,
    description: `Jelajahi semua merek pilihan di ${settings.siteName}.`,
    alternates: { canonical: "/merk" },
  };
}

export default async function BrandIndexPage() {
  const [brands, settings, themeMap] = await Promise.all([
    getBrandsWithProducts(),
    getSiteSettings(),
    getCategoryThemeMap(),
  ]);

  return (
    <div className="storefront-theme contents">
      <SiteHeader siteName={settings.siteName} tagline={settings.tagline} />

      <main className="w-full flex-1 bg-white px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <ScrollReveal>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-400">
                {settings.tagline}
              </p>
              <h1 className="mt-3 text-3xl font-extrabold uppercase tracking-tight text-ink-950 sm:text-4xl">
                Semua Merek
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
                Pilih merek untuk menjelajahi landing page dan produknya.
              </p>
            </div>
          </ScrollReveal>

          {brands.length === 0 ? (
            <p className="mt-12 text-center text-sm text-ink-500">
              Belum ada merek yang berisi produk. Masuk ke{" "}
              <Link href="/admin" className="font-medium text-ink-900 underline">
                halaman admin
              </Link>{" "}
              untuk menambahkan merek.
            </p>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {brands.map((brand, index) => {
                const theme = pickCategoryTheme(themeMap, brand.themeKey);
                return (
                  <ScrollReveal key={brand.slug} delay={(index % 6) * 60}>
                    <Link
                      href={`/merk/${encodeURIComponent(brand.slug)}`}
                      className="group flex h-full flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/10"
                      style={{ backgroundColor: theme.band }}
                    >
                      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden p-6">
                        {brand.logoUrl ? (
                          <div className="relative h-full w-full">
                            <Image
                              src={brand.logoUrl}
                              alt={brand.name}
                              fill
                              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 92vw"
                              className="object-contain transition duration-500 group-hover:scale-105"
                            />
                          </div>
                        ) : (
                          <span
                            className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-black"
                            style={{ backgroundColor: theme.accent, color: "#fff" }}
                          >
                            {brand.name.charAt(0)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-3 px-6 pb-6">
                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-bold" style={{ color: theme.bandText }}>
                            {brand.name}
                          </h2>
                          <p className="text-xs" style={{ color: theme.bandText, opacity: 0.65 }}>
                            {brand.productCount} produk
                          </p>
                        </div>
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition group-hover:scale-110"
                          style={{ backgroundColor: theme.accent }}
                          aria-hidden
                        >
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                    </Link>
                  </ScrollReveal>
                );
              })}
            </div>
          )}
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
