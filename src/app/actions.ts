"use server";

import { getProductsPage, type ProductCardData, type ProductSortKey } from "@/lib/products";

export async function loadMoreProductsAction(
  category: string | undefined,
  page: number,
  q?: string,
  platform?: string,
  sort?: ProductSortKey,
  brand?: string
): Promise<{ items: ProductCardData[]; hasMore: boolean }> {
  const { items, hasMore } = await getProductsPage({ category, platform, brand, q, sort, page });
  return { items, hasMore };
}
