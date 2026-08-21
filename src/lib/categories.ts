import { prisma } from "@/lib/prisma";

export function getAllCategories() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      detailTemplate: true,
      themeKey: true,
      sortOrder: true,
      _count: { select: { products: true } },
    },
  });
}

export function getCategoryOptions() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
}
