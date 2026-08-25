"use server";

import { getProductsPage, type ProductCardData, type ProductSortKey } from "@/lib/products";

export async function loadMoreProductsAction(
  category: string | undefined,
  page: number,
  q?: string,
  platform?: string,
  sort?: ProductSortKey,
  pageSlug?: string
): Promise<{ items: ProductCardData[]; hasMore: boolean }> {
  const { items, hasMore } = await getProductsPage({ category, platform, pageSlug, q, sort, page });
  return { items, hasMore };
}
