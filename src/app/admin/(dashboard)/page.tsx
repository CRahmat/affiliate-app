import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { Package, Tags, Store, Users, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { platformBadgeClass } from "@/lib/platformColors";
import { getCurrentAdmin, hasPrivilege } from "@/lib/session";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { StatCard } from "@/components/admin/StatCard";
import { DashboardContentSkeleton } from "@/components/admin/AdminContentSkeletons";
import { ProductsTrendChart, type TrendPoint } from "@/components/admin/charts/ProductsTrendChart";
import { PlatformDonutChart } from "@/components/admin/charts/PlatformDonutChart";

export const metadata = { title: "Dashboard — Affiliate App CMS" };
export const dynamic = "force-dynamic";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * DAY_MS);
}

/**
 * `<Suspense>` dipasang manual di sini (bukan lewat konvensi file `loading.tsx` di level
 * segmen `(dashboard)`) supaya `DashboardContentSkeleton` cuma bisa muncul sebagai fallback
 * dari halaman ini sendiri — tidak mungkin "bocor" jadi fallback untuk route lain di bawah
 * `(dashboard)` (mis. /admin/products), karena tidak ada lagi boundary ambient di level
 * segmen yang dipakai bersama oleh semua route saudaranya.
 */
export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardContentSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const admin = await getCurrentAdmin();
  if (!admin) return null;
  if (!hasPrivilege(admin, "dashboard")) return <AccessDenied />;
  const canSeeUsers = hasPrivilege(admin, "users");
  const sevenDaysAgo = daysAgo(7);

  const [
    productCount,
    categoryCount,
    categoriesWithProducts,
    platformCount,
    platformsWithProducts,
    userCount,
    loginsThisWeek,
    newProductsThisWeek,
    recentProducts,
    productDates,
    platforms,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.category.count({ where: { products: { some: {} } } }),
    prisma.platform.count(),
    prisma.platform.count({ where: { productLinks: { some: {} } } }),
    prisma.adminUser.count({ where: { organizationId: admin.organizationId } }),
    prisma.adminUser.count({
      where: { organizationId: admin.organizationId, lastLoginAt: { gte: sevenDaysAgo } },
    }),
    prisma.product.count({ where: { DateIn: { gte: sevenDaysAgo } } }),
    prisma.product.findMany({
      orderBy: { DateIn: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        price: true,
        imageUrl: true,
        category: { select: { name: true } },
        platformLinks: {
          orderBy: { sortOrder: "asc" },
          select: { platformId: true, platform: { select: { name: true, color: true } } },
        },
      },
    }),
    prisma.product.findMany({ select: { DateIn: true } }),
    prisma.platform.findMany({
      orderBy: { sortOrder: "asc" },
      select: { name: true, _count: { select: { productLinks: true } } },
    }),
  ]);

  const trendData = buildMonthlyTrend(productDates.map((p) => p.DateIn));
  const donutData = platforms
    .filter((p) => p._count.productLinks > 0)
    .map((p) => ({ name: p.name, count: p._count.productLinks }));

  const stats = [
    {
      label: "Total Produk",
      value: productCount,
      href: "/admin/products",
      icon: Package,
      iconBgClass: "bg-brand-50",
      iconColorClass: "text-brand-600",
      trendText: newProductsThisWeek > 0 ? `+${newProductsThisWeek} minggu ini` : "Belum ada minggu ini",
      trendUp: newProductsThisWeek > 0,
    },
    {
      label: "Kategori",
      value: categoryCount,
      href: "/admin/categories",
      icon: Tags,
      iconBgClass: "bg-accent-100",
      iconColorClass: "text-accent-600",
      trendText: `${categoriesWithProducts} aktif`,
      trendUp: false,
    },
    {
      label: "Platform",
      value: platformCount,
      href: "/admin/platforms",
      icon: Store,
      iconBgClass: "bg-blue-50",
      iconColorClass: "text-blue-600",
      trendText: `${platformsWithProducts} terhubung`,
      trendUp: false,
    },
    ...(canSeeUsers
      ? [
          {
            label: "Pengguna Admin",
            value: userCount,
            href: "/admin/users",
            icon: Users,
            iconBgClass: "bg-rose-50",
            iconColorClass: "text-rose-600",
            trendText: loginsThisWeek > 0 ? `${loginsThisWeek} login minggu ini` : "Belum ada login minggu ini",
            trendUp: loginsThisWeek > 0,
          },
        ]
      : []),
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
        <p className="text-sm text-ink-500">Ringkasan katalog affiliate kamu.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5 lg:col-span-2">
          <h2 className="font-semibold text-ink-900">Produk Ditambahkan</h2>
          <p className="text-sm text-ink-500">6 bulan terakhir</p>
          <div className="mt-2">
            <ProductsTrendChart data={trendData} />
          </div>
        </div>

        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5">
          <h2 className="font-semibold text-ink-900">Distribusi Platform</h2>
          <p className="text-sm text-ink-500">Jumlah produk per platform</p>
          <div className="mt-4">
            <PlatformDonutChart data={donutData} />
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
        <div className="flex items-center justify-between border-b border-ink-900/8 px-5 py-4">
          <h2 className="font-semibold text-ink-900">Produk Terbaru</h2>
          <Link
            href="/admin/products"
            className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
          >
            Lihat semua <ArrowRight size={14} />
          </Link>
        </div>
        {recentProducts.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-500">
            Belum ada produk. Mulai dengan menambahkan produk pertamamu.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-3 font-semibold">Produk</th>
                  <th className="px-5 py-3 font-semibold">Kategori</th>
                  <th className="px-5 py-3 font-semibold">Platform</th>
                  <th className="px-5 py-3 text-right font-semibold">Harga</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/8">
                {recentProducts.map((product) => (
                  <tr key={product.id} className="transition hover:bg-canvas-50">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
                          <Image src={product.imageUrl} alt={product.name} fill sizes="36px" className="object-cover" />
                        </div>
                        <span className="max-w-[220px] truncate font-medium text-ink-900">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-ink-600">{product.category.name}</td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {product.platformLinks.map((pl) => (
                          <span
                            key={pl.platformId}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${platformBadgeClass(pl.platform.color)}`}
                          >
                            {pl.platform.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-ink-900">
                      {formatPrice(product.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
    const monthsAgo =
      (now.getFullYear() - date.getFullYear()) * 12 + (now.getMonth() - date.getMonth());
    if (monthsAgo >= 0 && monthsAgo <= 5) {
      buckets[5 - monthsAgo].count += 1;
    }
  }

  return buckets;
}
