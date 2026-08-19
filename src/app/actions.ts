"use server";

import { getProductsPage, type ProductCardData } from "@/lib/products";

export async function loadMoreProductsAction(
  category: string | undefined,
  page: number
): Promise<{ items: ProductCardData[]; hasMore: boolean }> {
  const { items, hasMore } = await getProductsPage({ category, page });
  return { items, hasMore };
}
