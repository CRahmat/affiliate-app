import { prisma } from "@/lib/prisma";

export function getAllPlatforms() {
  return prisma.platform.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      color: true,
      sortOrder: true,
      _count: { select: { productLinks: true } },
    },
  });
}

export function getPlatformOptions() {
  return prisma.platform.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
}

export function getPlatformsWithProducts() {
  return prisma.platform.findMany({
    where: { productLinks: { some: {} } },
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true },
  });
}
