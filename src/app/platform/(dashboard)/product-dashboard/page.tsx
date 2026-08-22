import Image from "next/image";
import { Package, Building2, Eye, MousePointerClick, Tags, Store, Users } from "lucide-react";
import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { StatCard } from "@/components/admin/StatCard";
import { BreakdownDonutChart } from "@/components/admin/charts/BreakdownDonutChart";
import { TimeSeriesRangeChart } from "@/components/admin/charts/TimeSeriesRangeChart";
import { TimeRangeTabs } from "@/components/admin/TimeRangeTabs";
import { OrgsTrendChart, type TrendPoint } from "@/components/platform/charts/OrgsTrendChart";
import { parseRangeKey } from "@/lib/analytics/timeRange";
import {
  getPlatformProductStats,
  getTopProductsAcrossTenants,
  getCategoryBreakdownAcrossTenants,
  getPlatformBreakdownAcrossTenants,
  getProductTrafficTimeBuckets,
} from "@/lib/analytics/platformProductDashboard";

export const metadata = { title: "Dashboard Produk — Platform Admin" };
export const dynamic = "force-dynamic";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export default async function PlatformProdukDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ trafficRange?: string }>;
}) {
  await requirePlatformAdmin();
  const { trafficRange } = await searchParams;
  const activeRange = parseRangeKey(trafficRange);

  const [stats, topProducts, categoryBreakdown, platformBreakdown, timeBuckets, productDates] = await Promise.all([
    getPlatformProductStats(),
    getTopProductsAcrossTenants(10),
    getCategoryBreakdownAcrossTenants(),
    getPlatformBreakdownAcrossTenants(),
    getProductTrafficTimeBuckets(activeRange),
    rawPrisma.product.findMany({ select: { createdAt: true } }),
  ]);

  const trendData = buildMonthlyTrend(productDates.map((p) => p.createdAt));

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900">Dashboard Produk</h1>
        <p className="text-sm text-ink-500">Analisa lengkap data & trafik produk dari seluruh tenant.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Produk"
          value={stats.totalProducts}
          icon={Package}
          iconBgClass="bg-indigo-50"
          iconColorClass="text-indigo-600"
          trendText={`${stats.newLast30Days} baru 30 hari`}
          trendUp={stats.newLast30Days > 0}
        />
        <StatCard
          label="Kategori"
          value={stats.totalCategories}
          icon={Tags}
          iconBgClass="bg-accent-100"
          iconColorClass="text-accent-600"
          trendText={`${stats.categoriesActive} aktif`}
        />
        <StatCard
          label="Platform"
          value={stats.totalPlatforms}
          icon={Store}
          iconBgClass="bg-blue-50"
          iconColorClass="text-blue-600"
          trendText={`${stats.platformsConnected} terhubung`}
        />
        <StatCard
          label="Pengguna Admin"
          value={stats.totalAdminUsers}
          icon={Users}
          iconBgClass="bg-rose-50"
          iconColorClass="text-rose-600"
          trendText={stats.loginsThisWeek > 0 ? `${stats.loginsThisWeek} login minggu ini` : "Belum ada login minggu ini"}
          trendUp={stats.loginsThisWeek > 0}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Tenant Produk Terbanyak"
          value={stats.topTenant?.name ?? "-"}
          icon={Building2}
          iconBgClass="bg-violet-50"
          iconColorClass="text-violet-600"
          trendText={stats.topTenant ? `${stats.topTenant.count} produk` : undefined}
        />
        <StatCard
          label="Page Views Produk"
          value={stats.totalPageViews30d}
          icon={Eye}
          iconBgClass="bg-blue-50"
          iconColorClass="text-blue-600"
          trendText="30 hari terakhir"
        />
        <StatCard
          label="Klik Affiliate"
          value={stats.totalAffiliateClicks30d}
          icon={MousePointerClick}
          iconBgClass="bg-rose-50"
          iconColorClass="text-rose-600"
          trendText="30 hari terakhir"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5 lg:col-span-2">
          <h2 className="font-semibold text-ink-900">Produk Ditambahkan</h2>
          <p className="text-sm text-ink-500">6 bulan terakhir, semua tenant</p>
          <div className="mt-2">
            <OrgsTrendChart data={trendData} unitLabel="produk baru" />
          </div>
        </div>
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5">
          <h2 className="font-semibold text-ink-900">Kategori Terbanyak</h2>
          <p className="text-sm text-ink-500">Jumlah produk per kategori</p>
          <div className="mt-4">
            <BreakdownDonutChart data={categoryBreakdown} unit="produk" />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-ink-900">Jam Akses Produk</h2>
            <p className="text-sm text-ink-500">
              Jam/hari halaman produk paling banyak dikunjungi, digabung dari seluruh tenant.
            </p>
          </div>
          <TimeRangeTabs active={activeRange} basePath="/platform/product-dashboard" paramName="trafficRange" />
        </div>
        <TimeSeriesRangeChart data={timeBuckets} unitLabel="kunjungan produk" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5 lg:col-span-2">
          <div className="border-b border-ink-900/8 px-5 py-4">
            <h2 className="font-semibold text-ink-900">Produk Terlaris</h2>
            <p className="text-sm text-ink-500">Diurutkan dari yang paling sering dilihat, 30 hari terakhir.</p>
          </div>
          {topProducts.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-ink-500">Belum ada data kunjungan produk.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                    <th className="px-5 py-3 font-semibold">Produk</th>
                    <th className="px-5 py-3 font-semibold">Tenant</th>
                    <th className="px-5 py-3 text-right font-semibold">Dilihat</th>
                    <th className="px-5 py-3 text-right font-semibold">Klik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/8">
                  {topProducts.map((product) => (
                    <tr key={product.id} className="transition hover:bg-canvas-50">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
                            <Image src={product.imageUrl} alt={product.name} fill sizes="36px" className="object-cover" />
                          </div>
                          <span className="max-w-[220px] truncate font-medium text-ink-900">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                          {product.organizationName}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-ink-900">{product.views}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums text-ink-900">{product.clicks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5">
          <h2 className="font-semibold text-ink-900">Distribusi Platform</h2>
          <p className="text-sm text-ink-500">Jumlah produk per marketplace</p>
          <div className="mt-4">
            <BreakdownDonutChart data={platformBreakdown} unit="produk" />
          </div>
        </div>
      </div>
    </div>
  );
}

function buildMonthlyTrend(dates: Date[]): TrendPoint[] {
  const now = new Date();
  const buckets: TrendPoint[] = [];

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ month: MONTH_LABELS[d.getMonth()], count: 0 });
  }

  for (const date of dates) {
    const monthsAgo = (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
    if (monthsAgo >= 0 && monthsAgo <= 5) {
      buckets[5 - monthsAgo].count += 1;
    }
  }

  return buckets;
}
