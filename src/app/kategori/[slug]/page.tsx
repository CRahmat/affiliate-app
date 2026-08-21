import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getCategoryBySlug, getCategoriesWithProducts, getProductsPage } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { getCategoryTheme } from "@/lib/categoryThemes";
import { SiteHeader } from "@/components/catalog/SiteHeader";
import { CategoryFilter } from "@/components/catalog/CategoryFilter";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Footer } from "@/components/catalog/Footer";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSiteSettings()]);
  if (!category) return { title: "Kategori tidak ditemukan" };

  return {
    title: `${category.name} — ${settings.siteName}`,
    description: `Kumpulan produk ${category.name} pilihan di ${settings.siteName}.`,
    alternates: { canonical: `/kategori/${slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, settings] = await Promise.all([getCategoryBySlug(slug), getSiteSettings()]);

  if (!category) notFound();

  const [categories, { items, hasMore, total }] = await Promise.all([
    getCategoriesWithProducts(),
    getProductsPage({ category: slug, page: 1 }),
  ]);

  const theme = getCategoryTheme(category.themeKey);

  return (
    <>
      <SiteHeader siteName={settings.siteName} />

      <main className="w-full flex-1 bg-white px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-7xl">
          <nav className="flex items-center gap-1 text-xs text-ink-400" aria-label="Breadcrumb">
            <Link href="/" className="transition hover:text-ink-700">
              Beranda
            </Link>
            <ChevronRight size={13} />
            <Link href="/kategori" className="transition hover:text-ink-700">
              Kategori
            </Link>
            <ChevronRight size={13} />
            <span className="text-ink-700">{category.name}</span>
          </nav>

          <ScrollReveal>
            <div
              className="mt-4 overflow-hidden rounded-3xl px-6 py-10 text-center sm:px-10 sm:py-14"
              style={{ backgroundColor: theme.band }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-[0.25em]"
                style={{ color: theme.accent }}
              >
                Kategori
              </p>
              <h1
                className="mt-3 text-3xl font-extrabold uppercase tracking-tight sm:text-4xl"
                style={{ color: theme.bandText }}
              >
                {category.name}
              </h1>
              <p className="mt-3 text-sm" style={{ color: theme.bandText, opacity: 0.7 }}>
                {total} produk pilihan di kategori ini.
              </p>
            </div>

            <div className="mt-8">
              <CategoryFilter categories={categories} active={slug} />
            </div>
          </ScrollReveal>

          <div className="mt-10">
            <ProductGrid
              key={slug}
              initialItems={items}
              initialHasMore={hasMore}
              category={slug}
            />
          </div>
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
