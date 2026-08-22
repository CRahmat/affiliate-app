import { Fragment } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBrandBySlug, getProductsByIds, getProductsPage } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { getCategoryTheme } from "@/lib/categoryThemes";
import { getBrandCategoriesWithProducts } from "@/lib/categories";
import { parseBrandBlocks } from "@/lib/brandBlocks";
import { ScrollProgressBar } from "@/components/brand/ScrollProgressBar";
import { renderBrandBlock } from "@/components/brand/blocks";
import type { ProductCardData } from "@/lib/products";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [brand, settings] = await Promise.all([getBrandBySlug(slug), getSiteSettings()]);
  if (!brand) return { title: "Merek tidak ditemukan" };

  return {
    title: `${brand.name} — ${settings.siteName}`,
    description: `Landing page merek ${brand.name} di ${settings.siteName}.`,
    alternates: { canonical: `/merk/${slug}` },
  };
}

export default async function BrandLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [brand, settings] = await Promise.all([getBrandBySlug(slug), getSiteSettings()]);

  if (!brand) notFound();

  const theme = getCategoryTheme(brand.themeKey);
  const blocks = parseBrandBlocks(brand.blocks);

  const heroProductsByBlock = new Map<string, ProductCardData[]>();
  const featuredProductsByBlock = new Map<string, ProductCardData[]>();
  let allProductsPage: { items: ProductCardData[]; hasMore: boolean; total: number } | null = null;

  for (const block of blocks) {
    if (block.type === "hero") {
      heroProductsByBlock.set(block.id, await getProductsByIds(block.data.productIds));
    } else if (block.type === "featuredProducts") {
      featuredProductsByBlock.set(block.id, await getProductsByIds(block.data.productIds));
    } else if (block.type === "allProducts" && !allProductsPage) {
      allProductsPage = await getProductsPage({ brand: slug, page: 1 });
    }
  }

  const categories = blocks.some((b) => b.type === "allProducts")
    ? await getBrandCategoriesWithProducts(brand.id)
    : [];

  const renderedBlocks = blocks.map((block) => (
    <Fragment key={block.id}>
      {renderBrandBlock(block, {
        theme,
        brandSlug: slug,
        heroProducts: heroProductsByBlock.get(block.id) ?? [],
        featuredProducts: featuredProductsByBlock.get(block.id) ?? [],
        allProductsPage,
        categories,
      })}
    </Fragment>
  ));

  return (
    <>
      <ScrollProgressBar color={theme.accent} />

      <main className="w-full flex-1 bg-white" style={{ animation: "fade-in 0.5s ease-out" }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6">
          {blocks.length === 0 ? (
            <p className="py-14 text-center text-sm text-ink-500">
              Landing page merek ini belum memiliki konten.
            </p>
          ) : (
            renderedBlocks
          )}
        </div>
      </main>

      <footer className="border-t border-ink-900/8 bg-white px-4 py-8 text-center sm:px-6">
        <p className="text-xs text-ink-400">
          {settings.siteName} · Semua tautan mengarah ke platform pihak ketiga.
        </p>
      </footer>
    </>
  );
}
