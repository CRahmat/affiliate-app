import { rawPrisma } from "@/lib/prisma";
import { bucketTimestamps, getRangeWindow, type RangeKey, type TimeBucket } from "@/lib/analytics/timeRange";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * DAY_MS);
}

export type PlatformProductStats = {
  totalProducts: number;
  newLast30Days: number;
  totalPageViews30d: number;
  totalAffiliateClicks30d: number;
  topTenant: { name: string; count: number } | null;
  // Data yang sama seperti dashboard admin tenant biasa, tapi digabung lintas tenant.
  totalCategories: number;
  categoriesActive: number;
  totalPlatforms: number;
  platformsConnected: number;
  totalAdminUsers: number;
  loginsThisWeek: number;
};

export async function getPlatformProductStats(): Promise<PlatformProductStats> {
  const since30d = daysAgo(30);
  const since7d = daysAgo(7);

  const [
    totalProducts,
    newLast30Days,
    totalPageViews30d,
    totalAffiliateClicks30d,
    orgCounts,
    totalCategories,
    categoriesActive,
    totalPlatforms,
    platformsConnected,
    totalAdminUsers,
    loginsThisWeek,
  ] = await Promise.all([
    rawPrisma.product.count(),
    rawPrisma.product.count({ where: { createdAt: { gte: since30d } } }),
    rawPrisma.pageView.count({ where: { pageType: "product", createdAt: { gte: since30d } } }),
    rawPrisma.affiliateClick.count({ where: { createdAt: { gte: since30d } } }),
    rawPrisma.organization.findMany({
      select: { name: true, _count: { select: { products: true } } },
      orderBy: { products: { _count: "desc" } },
      take: 1,
    }),
    rawPrisma.category.count(),
    rawPrisma.category.count({ where: { products: { some: {} } } }),
    rawPrisma.platform.count(),
    rawPrisma.platform.count({ where: { productLinks: { some: {} } } }),
    rawPrisma.adminUser.count(),
    rawPrisma.adminUser.count({ where: { lastLoginAt: { gte: since7d } } }),
  ]);

  const topTenant =
    orgCounts.length > 0 && orgCounts[0]._count.products > 0
      ? { name: orgCounts[0].name, count: orgCounts[0]._count.products }
      : null;

  return {
    totalProducts,
    newLast30Days,
    totalPageViews30d,
    totalAffiliateClicks30d,
    topTenant,
    totalCategories,
    categoriesActive,
    totalPlatforms,
    platformsConnected,
    totalAdminUsers,
    loginsThisWeek,
  };
}

export type TopProductAcrossTenants = {
  id: string;
  name: string;
  imageUrl: string;
  organizationName: string;
  views: number;
  clicks: number;
};

export async function getTopProductsAcrossTenants(limit = 10): Promise<TopProductAcrossTenants[]> {
  const since30d = daysAgo(30);

  const [viewGroups, clickGroups] = await Promise.all([
    rawPrisma.pageView.groupBy({
      by: ["productId"],
      where: { createdAt: { gte: since30d }, productId: { not: null } },
      _count: { _all: true },
    }),
    rawPrisma.affiliateClick.groupBy({
      by: ["productId"],
      where: { createdAt: { gte: since30d } },
      _count: { _all: true },
    }),
  ]);

  const viewsById = new Map(viewGroups.map((g) => [g.productId as string, g._count._all]));
  const clicksById = new Map(clickGroups.map((g) => [g.productId, g._count._all]));
  const ids = [...new Set([...viewsById.keys(), ...clicksById.keys()])];
  if (ids.length === 0) return [];

  const products = await rawPrisma.product.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, imageUrl: true, organization: { select: { name: true } } },
  });

  return products
    .map((p) => ({
      id: p.id,
      name: p.name,
      imageUrl: p.imageUrl,
      organizationName: p.organization.name,
      views: viewsById.get(p.id) ?? 0,
      clicks: clicksById.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.views - a.views || b.clicks - a.clicks)
    .slice(0, limit);
}

export type BreakdownRow = { label: string; count: number };

export async function getCategoryBreakdownAcrossTenants(limit = 8): Promise<BreakdownRow[]> {
  const groups = await rawPrisma.category.findMany({
    select: { name: true, _count: { select: { products: true } } },
    orderBy: { products: { _count: "desc" } },
    take: limit,
  });
  return groups.filter((g) => g._count.products > 0).map((g) => ({ label: g.name, count: g._count.products }));
}

export async function getPlatformBreakdownAcrossTenants(limit = 8): Promise<BreakdownRow[]> {
  const groups = await rawPrisma.platform.findMany({
    select: { name: true, _count: { select: { productLinks: true } } },
    orderBy: { productLinks: { _count: "desc" } },
    take: limit,
  });
  return groups.filter((g) => g._count.productLinks > 0).map((g) => ({ label: g.name, count: g._count.productLinks }));
}

/** Jam/hari akses ke halaman produk, digabung dari seluruh tenant. */
export async function getProductTrafficTimeBuckets(range: RangeKey): Promise<TimeBucket[]> {
  const { start } = getRangeWindow(range);
  const rows = await rawPrisma.pageView.findMany({
    where: { pageType: "product", createdAt: { gte: start } },
    select: { createdAt: true },
  });
  return bucketTimestamps(rows.map((r) => r.createdAt), range);
}
