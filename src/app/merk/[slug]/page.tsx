import { Fragment } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBrandBySlug, getProductsByIds, getProductsPage } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { getCategoryTheme } from "@/lib/categoryThemes";
import { getBrandCategoriesWithProducts } from "@/lib/categories";
import { parseThemeBlocks, parseBrandContentBlocks, type BrandContentBlock } from "@/lib/brandBlocks";
import { prisma } from "@/lib/prisma";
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

  const [theme, themeRow] = await Promise.all([
    getCategoryTheme(brand.themeKey),
    prisma.theme.findUnique({ where: { key: brand.themeKey }, select: { blocks: true } }),
  ]);
  const themeBlocks = parseThemeBlocks(themeRow?.blocks);
  const contentById = new Map(parseBrandContentBlocks(brand.blocks).map((c) => [c.id, c]));

  const heroProductsByBlock = new Map<string, ProductCardData[]>();
  const featuredProductsByBlock = new Map<string, ProductCardData[]>();
  let allProductsPage: { items: ProductCardData[]; hasMore: boolean; total: number } | null = null;

  for (const themeBlock of themeBlocks) {
    const content = contentById.get(themeBlock.id);
    if (!content) continue;
    if (content.type === "hero") {
      heroProductsByBlock.set(content.id, await getProductsByIds(content.data.productIds));
    } else if (content.type === "featuredProducts") {
      featuredProductsByBlock.set(content.id, await getProductsByIds(content.data.productIds));
    } else if (content.type === "allProducts" && !allProductsPage) {
      allProductsPage = await getProductsPage({ brand: slug, page: 1 });
    }
  }

  const categories = themeBlocks.some((b) => b.type === "allProducts")
    ? await getBrandCategoriesWithProducts(brand.id)
    : [];

  const renderablePairs: { themeBlock: (typeof themeBlocks)[number]; content: BrandContentBlock }[] = [];
  for (const themeBlock of themeBlocks) {
    const content = contentById.get(themeBlock.id);
    if (content) renderablePairs.push({ themeBlock, content });
  }

  const renderedBlocks = renderablePairs.map(({ themeBlock, content }) => (
    <Fragment key={themeBlock.id}>
      {renderBrandBlock(themeBlock, content, {
        theme,
        brandSlug: slug,
        heroProducts: heroProductsByBlock.get(content.id) ?? [],
        featuredProducts: featuredProductsByBlock.get(content.id) ?? [],
        allProductsPage,
        categories,
      })}
    </Fragment>
  ));

  return (
    <div className="storefront-theme contents">
      <ScrollProgressBar color={theme.accent} />

      <main className="w-full flex-1 bg-white" style={{ animation: "fade-in 0.5s ease-out" }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6">
          {renderablePairs.length === 0 ? (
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
    </div>
  );
}
