import type { Platform } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const PAGE_SIZE = 12;

const cardSelect = {
  id: true,
  name: true,
  category: true,
  platform: true,
  price: true,
  compareAtPrice: true,
  badge: true,
  imageUrl: true,
  affiliateUrl: true,
} as const;

export type ProductCardData = {
  id: string;
  name: string;
  category: string;
  platform: Platform;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  imageUrl: string;
  affiliateUrl: string;
};

export async function getCategories(): Promise<string[]> {
  const rows = await prisma.product.findMany({
    distinct: ["category"],
    select: { category: true },
    orderBy: { category: "asc" },
  });
  return rows.map((r) => r.category);
}

export async function getProductsPage({
  category,
  page,
}: {
  category?: string;
  page: number;
}): Promise<{ items: ProductCardData[]; hasMore: boolean; total: number }> {
  const where = category ? { category } : {};

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy: { sortOrder: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: cardSelect,
    }),
    prisma.product.count({ where }),
  ]);

  return { items, hasMore: page * PAGE_SIZE < total, total };
}
