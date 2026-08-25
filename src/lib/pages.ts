import { prisma } from "@/lib/prisma";

export function getAllPages() {
  return prisma.page.findMany({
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

export function getPageOptions() {
  return prisma.page.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
}
