import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getCategoryTiles } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { getCategoryTheme } from "@/lib/categoryThemes";
import { SiteHeader } from "@/components/catalog/SiteHeader";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Footer } from "@/components/catalog/Footer";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `Kategori — ${settings.siteName}`,
    description: `Jelajahi semua kategori produk pilihan di ${settings.siteName}.`,
    alternates: { canonical: "/kategori" },
  };
}

export default async function CategoryIndexPage() {
  const [tiles, settings] = await Promise.all([getCategoryTiles(), getSiteSettings()]);

  return (
    <>
      <SiteHeader siteName={settings.siteName} />

      <main className="w-full flex-1 bg-white px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <ScrollReveal>
            <div className="mx-auto max-w-xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-ink-400">
                {settings.tagline}
              </p>
              <h1 className="mt-3 text-3xl font-extrabold uppercase tracking-tight text-ink-950 sm:text-4xl">
                Semua Kategori
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-sm text-ink-500">
                Pilih kategori untuk menjelajahi produk yang sudah kami kurasi.
              </p>
            </div>
          </ScrollReveal>

          {tiles.length === 0 ? (
            <p className="mt-12 text-center text-sm text-ink-500">
              Belum ada kategori yang berisi produk. Masuk ke{" "}
              <Link href="/admin" className="font-medium text-ink-900 underline">
                halaman admin
              </Link>{" "}
              untuk menambahkan produk.
            </p>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {tiles.map((tile, index) => {
                const theme = getCategoryTheme(tile.themeKey);
                return (
                  <ScrollReveal key={tile.slug} delay={(index % 6) * 60}>
                    <Link
                      href={`/kategori/${encodeURIComponent(tile.slug)}`}
                      className="group flex h-full flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/10"
                      style={{ backgroundColor: theme.band }}
                    >
                      <div className="relative aspect-[16/10] overflow-hidden p-6">
                        <div className="relative h-full w-full">
                          <Image
                            src={tile.imageUrl}
                            alt={tile.name}
                            fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 92vw"
                            className="object-contain transition duration-500 group-hover:scale-105"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 px-6 pb-6">
                        <div className="min-w-0">
                          <h2
                            className="truncate text-lg font-bold"
                            style={{ color: theme.bandText }}
                          >
                            {tile.name}
                          </h2>
                          <p className="text-xs" style={{ color: theme.bandText, opacity: 0.65 }}>
                            {tile.productCount} produk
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
        categories={tiles}
        contactWhatsapp={settings.contactWhatsapp}
        contactEmail={settings.contactEmail}
      />
    </>
  );
}
