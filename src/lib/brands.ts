import { prisma } from "@/lib/prisma";

export function getAllBrands() {
  return prisma.brand.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      themeKey: true,
      sortOrder: true,
      _count: { select: { products: true } },
    },
  });
}

export function getBrandOptions() {
  return prisma.brand.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
}
