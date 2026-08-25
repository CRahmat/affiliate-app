import { Fragment } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPageBySlug, getProductsByIds, getProductsPage } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { getCategoryTheme } from "@/lib/categoryThemes";
import { getPageCategoriesWithProducts } from "@/lib/categories";
import { parseThemeBlocks, parsePageContentBlocks, type PageContentBlock } from "@/lib/pageBlocks";
import { prisma } from "@/lib/prisma";
import { ScrollProgressBar } from "@/components/page/ScrollProgressBar";
import { renderPageBlock, renderHeaderBlock } from "@/components/page/blocks";
import type { ProductCardData } from "@/lib/products";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [page, settings] = await Promise.all([getPageBySlug(slug), getSiteSettings()]);
  if (!page) return { title: "Page tidak ditemukan" };

  return {
    title: `${page.name} — ${settings.siteName}`,
    description: `Landing page ${page.name} di ${settings.siteName}.`,
    alternates: { canonical: `/halaman/${slug}` },
  };
}

export default async function PageLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [page, settings] = await Promise.all([getPageBySlug(slug), getSiteSettings()]);

  if (!page) notFound();

  const [theme, themeRow] = await Promise.all([
    getCategoryTheme(page.themeKey),
    prisma.theme.findUnique({ where: { key: page.themeKey }, select: { blocks: true } }),
  ]);
  const themeBlocks = parseThemeBlocks(themeRow?.blocks);
  const contentById = new Map(parsePageContentBlocks(page.blocks).map((c) => [c.id, c]));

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
      allProductsPage = await getProductsPage({ pageSlug: slug, page: 1 });
    }
  }

  const categories = themeBlocks.some((b) => b.type === "allProducts")
    ? await getPageCategoriesWithProducts(page.id)
    : [];

  const customComponentIds = themeBlocks
    .filter((b) => b.type === "custom" && b.componentId)
    .map((b) => b.componentId as string);
  const customComponentRows =
    customComponentIds.length > 0
      ? await prisma.component.findMany({
          where: { id: { in: customComponentIds }, IsDeleted: false },
          select: { id: true, htmlTemplate: true, cssSource: true, fieldSchema: true },
        })
      : [];
  const customComponents = Object.fromEntries(
    customComponentRows.map((c) => [
      c.id,
      { htmlTemplate: c.htmlTemplate, cssSource: c.cssSource, fieldSchema: c.fieldSchema },
    ])
  );

  const renderablePairs: { themeBlock: (typeof themeBlocks)[number]; content: PageContentBlock }[] = [];
  for (const themeBlock of themeBlocks) {
    if (themeBlock.type === "header") continue;
    const content = contentById.get(themeBlock.id);
    if (content) renderablePairs.push({ themeBlock, content });
  }

  const renderContext = {
    theme,
    pageSlug: slug,
    siteName: settings.siteName,
    allProductsPage,
    categories,
    customComponents,
  };

  const headerBlock = themeBlocks.find((b) => b.type === "header");
  const headerElement = headerBlock
    ? renderHeaderBlock(headerBlock, { ...renderContext, heroProducts: [], featuredProducts: [] })
    : null;

  const renderedBlocks = renderablePairs.map(({ themeBlock, content }) => (
    <Fragment key={themeBlock.id}>
      {renderPageBlock(themeBlock, content, {
        ...renderContext,
        heroProducts: heroProductsByBlock.get(content.id) ?? [],
        featuredProducts: featuredProductsByBlock.get(content.id) ?? [],
      })}
    </Fragment>
  ));

  return (
    <div className="storefront-theme contents">
      <ScrollProgressBar color={theme.accent} />
      {headerElement}

      <main className="w-full flex-1 bg-white" style={{ animation: "fade-in 0.5s ease-out" }}>
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6">
          {renderablePairs.length === 0 ? (
            <p className="py-14 text-center text-sm text-ink-500">
              Landing page ini belum memiliki konten.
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
