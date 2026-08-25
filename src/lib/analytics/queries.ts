import { prisma } from "@/lib/prisma";
import { getRangeWindow, bucketTimestamps, type RangeKey, type TimeBucket } from "@/lib/analytics/timeRange";

export const RANGE_OPTIONS = [
  { days: 7, label: "7 hari" },
  { days: 30, label: "30 hari" },
  { days: 90, label: "90 hari" },
] as const;

export const DEFAULT_RANGE_DAYS = 30;

export function parseRangeDays(value: string | undefined): number {
  const parsed = Number(value);
  return RANGE_OPTIONS.some((o) => o.days === parsed) ? parsed : DEFAULT_RANGE_DAYS;
}

function startOfRange(days: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - (days - 1));
  return d;
}

function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export type AnalyticsSummary = {
  uniqueVisitors: number;
  pageViews: number;
  affiliateClicks: number;
  productViews: number;
  clickRate: number | null;
};

export type DailyPoint = { day: string; visitors: number; views: number };
export type TopProductRow = {
  id: string;
  name: string;
  imageUrl: string;
  categoryName: string;
  views: number;
  clicks: number;
  clickRate: number | null;
};
export type BreakdownRow = { label: string; count: number };
export type SearchRow = { term: string; count: number; resultCount: number | null };

export async function getAnalyticsSummary(days: number): Promise<AnalyticsSummary> {
  const since = startOfRange(days);

  const [pageViews, productViews, affiliateClicks, distinctVisitors] = await Promise.all([
    prisma.pageView.count({ where: { createdAt: { gte: since }, source: "PUBLIC" } }),
    prisma.pageView.count({ where: { createdAt: { gte: since }, source: "PUBLIC", pageType: "product" } }),
    prisma.affiliateClick.count({ where: { createdAt: { gte: since } } }),
    prisma.pageView.findMany({
      where: { createdAt: { gte: since }, source: "PUBLIC" },
      distinct: ["visitorHash"],
      select: { visitorHash: true },
    }),
  ]);

  return {
    uniqueVisitors: distinctVisitors.length,
    pageViews,
    productViews,
    affiliateClicks,
    clickRate: productViews > 0 ? (affiliateClicks / productViews) * 100 : null,
  };
}

export async function getDailyTrend(days: number): Promise<DailyPoint[]> {
  const since = startOfRange(days);

  const rows = await prisma.pageView.findMany({
    where: { createdAt: { gte: since }, source: "PUBLIC" },
    select: { createdAt: true, visitorHash: true },
  });

  const buckets = new Map<string, { views: number; visitors: Set<string> }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    buckets.set(isoDay(d), { views: 0, visitors: new Set() });
  }

  for (const row of rows) {
    const bucket = buckets.get(isoDay(row.createdAt));
    if (!bucket) continue;
    bucket.views += 1;
    bucket.visitors.add(row.visitorHash);
  }

  return [...buckets.entries()].map(([day, b]) => ({
    day: day.slice(5), // MM-DD
    views: b.views,
    visitors: b.visitors.size,
  }));
}

export async function getTopProducts(days: number, limit = 10): Promise<TopProductRow[]> {
  const since = startOfRange(days);

  const [viewGroups, clickGroups] = await Promise.all([
    prisma.pageView.groupBy({
      by: ["productId"],
      where: { createdAt: { gte: since }, source: "PUBLIC", productId: { not: null } },
      _count: { _all: true },
    }),
    prisma.affiliateClick.groupBy({
      by: ["productId"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
  ]);

  const viewsById = new Map(viewGroups.map((g) => [g.productId as string, g._count._all]));
  const clicksById = new Map(clickGroups.map((g) => [g.productId, g._count._all]));

  const ids = [...new Set([...viewsById.keys(), ...clicksById.keys()])];
  if (ids.length === 0) return [];

  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, imageUrl: true, category: { select: { name: true } } },
  });

  return products
    .map((p) => {
      const views = viewsById.get(p.id) ?? 0;
      const clicks = clicksById.get(p.id) ?? 0;
      return {
        id: p.id,
        name: p.name,
        imageUrl: p.imageUrl,
        categoryName: p.category.name,
        views,
        clicks,
        clickRate: views > 0 ? (clicks / views) * 100 : null,
      };
    })
    .sort((a, b) => b.views - a.views || b.clicks - a.clicks)
    .slice(0, limit);
}

async function groupPageViewsBy(
  field: "referrerSource" | "device" | "country",
  days: number
): Promise<BreakdownRow[]> {
  const since = startOfRange(days);
  const groups = await prisma.pageView.groupBy({
    by: [field],
    where: { createdAt: { gte: since }, source: "PUBLIC" },
    _count: { _all: true },
  });

  return groups
    .map((g) => ({ label: (g[field] as string | null) ?? "Tidak diketahui", count: g._count._all }))
    .sort((a, b) => b.count - a.count);
}

const SOURCE_BREAKDOWN_LABEL: Record<string, string> = { PUBLIC: "Publik", ADMIN: "Admin" };

/** Perbandingan trafik pengunjung storefront (Publik) vs navigasi admin di panel CMS-nya
 * sendiri (Admin) — lihat komentar kolom `source` di model PageView. */
export async function getSourceBreakdown(days: number): Promise<BreakdownRow[]> {
  const since = startOfRange(days);
  const groups = await prisma.pageView.groupBy({
    by: ["source"],
    where: { createdAt: { gte: since } },
    _count: { _all: true },
  });

  return groups
    .map((g) => ({ label: SOURCE_BREAKDOWN_LABEL[g.source] ?? g.source, count: g._count._all }))
    .sort((a, b) => b.count - a.count);
}

export function getTrafficSources(days: number) {
  return groupPageViewsBy("referrerSource", days);
}

export function getDeviceBreakdown(days: number) {
  return groupPageViewsBy("device", days);
}

export function getCountryBreakdown(days: number) {
  return groupPageViewsBy("country", days);
}

export async function getTopSearches(days: number, limit = 10): Promise<SearchRow[]> {
  const since = startOfRange(days);
  const groups = await prisma.pageView.groupBy({
    by: ["searchTerm"],
    where: { createdAt: { gte: since }, source: "PUBLIC", searchTerm: { not: null } },
    _count: { _all: true },
    _min: { searchResultCount: true },
  });

  return groups
    .map((g) => ({
      term: g.searchTerm as string,
      count: g._count._all,
      resultCount: g._min.searchResultCount,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export async function getZeroResultSearches(days: number, limit = 10): Promise<SearchRow[]> {
  const all = await getTopSearches(days, 1000);
  return all.filter((s) => s.resultCount === 0).slice(0, limit);
}

/** Trafik dibagi per jam/hari/minggu/bulan sesuai rentang Stockbit-style yang dipilih. */
export async function getTimeBucketedTraffic(range: RangeKey): Promise<TimeBucket[]> {
  const { start } = getRangeWindow(range);
  const rows = await prisma.pageView.findMany({
    where: { createdAt: { gte: start }, source: "PUBLIC" },
    select: { createdAt: true },
  });
  return bucketTimestamps(rows.map((r) => r.createdAt), range);
}
