import Link from "next/link";
import { AlertTriangle, ArrowRight, Building2, Globe, Package, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { OrgsTrendChart, type TrendPoint } from "@/components/platform/charts/OrgsTrendChart";
import {
  SUBSCRIPTION_STATUS_LABEL,
  SUBSCRIPTION_STATUS_TONE,
  isSubscriptionLocked,
  getExpiryBadge,
} from "@/lib/subscription";
import { reconcileSubscriptionStatus } from "@/lib/subscriptionServer";

export const metadata = { title: "Dashboard — Platform Admin" };
export const dynamic = "force-dynamic";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const DAY_MS = 24 * 60 * 60 * 1000;

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * DAY_MS);
}

export default async function PlatformDashboardPage() {
  const thirtyDaysAgo = daysAgo(30);

  const [totalOrgs, totalAdmins, orgs, orgDates] = await Promise.all([
    prisma.organization.count(),
    prisma.adminUser.count(),
    prisma.organization.findMany({
      select: {
        id: true,
        name: true,
        createdAt: true,
        subscriptionStatus: true,
        subscriptionExpiresAt: true,
        _count: {
          select: {
            domains: true,
            adminUsers: true,
            products: true,
            pageViews: { where: { createdAt: { gte: thirtyDaysAgo } } },
          },
        },
      },
    }),
    prisma.organization.findMany({ select: { createdAt: true } }),
  ]);

  for (const org of orgs) {
    org.subscriptionStatus = await reconcileSubscriptionStatus(org);
  }

  const totalProducts = orgs.reduce((sum, org) => sum + org._count.products, 0);
  const totalDomains = orgs.reduce((sum, org) => sum + org._count.domains, 0);
  const totalPageViews30d = orgs.reduce((sum, org) => sum + org._count.pageViews, 0);

  const mostActive = [...orgs]
    .sort((a, b) => b._count.pageViews - a._count.pageViews || b._count.products - a._count.products)
    .filter((org) => org._count.pageViews > 0 || org._count.products > 0)
    .slice(0, 5);

  const recentOrgs = [...orgs].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5);
  const needsAttention = orgs.filter((org) => isSubscriptionLocked(org.subscriptionStatus));

  const trendData = buildMonthlyTrend(orgDates.map((o) => o.createdAt));

  const stats = [
    {
      label: "Total Tenant",
      value: totalOrgs,
      href: "/platform/organizations",
      icon: Building2,
      iconBgClass: "bg-indigo-50",
      iconColorClass: "text-indigo-600",
      trendText: `${totalDomains} domain terdaftar`,
      trendUp: false,
    },
    {
      label: "Admin Tenant",
      value: totalAdmins,
      icon: Users,
      iconBgClass: "bg-rose-50",
      iconColorClass: "text-rose-600",
    },
    {
      label: "Total Produk",
      value: totalProducts,
      icon: Package,
      iconBgClass: "bg-accent-100",
      iconColorClass: "text-accent-600",
      trendText: "semua tenant",
      trendUp: false,
    },
    {
      label: "Page Views",
      value: totalPageViews30d,
      icon: Globe,
      iconBgClass: "bg-blue-50",
      iconColorClass: "text-blue-600",
      trendText: "30 hari terakhir",
      trendUp: false,
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
        <p className="text-sm text-ink-500">Ringkasan seluruh tenant di platform ini.</p>
      </div>

      {needsAttention.length > 0 && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4">
          <div className="flex items-center gap-2 text-red-700">
            <AlertTriangle size={16} />
            <h2 className="text-sm font-bold">
              {needsAttention.length} Tenant Perlu Perhatian
            </h2>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {needsAttention.map((org) => (
              <li key={org.id}>
                <Link
                  href={`/platform/organizations/${org.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-white/70 px-3 py-2 text-sm transition hover:bg-white"
                >
                  <span className="font-medium text-ink-900">{org.name}</span>
                  <Badge tone={SUBSCRIPTION_STATUS_TONE[org.subscriptionStatus]}>
                    {SUBSCRIPTION_STATUS_LABEL[org.subscriptionStatus]}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5 lg:col-span-2">
          <h2 className="font-semibold text-ink-900">Tenant Baru</h2>
          <p className="text-sm text-ink-500">6 bulan terakhir</p>
          <div className="mt-2">
            <OrgsTrendChart data={trendData} />
          </div>
        </div>

        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5">
          <h2 className="font-semibold text-ink-900">Tenant Paling Aktif</h2>
          <p className="text-sm text-ink-500">Berdasarkan trafik & produk</p>
          <div className="mt-4">
            {mostActive.length === 0 ? (
              <p className="py-6 text-center text-sm text-ink-500">Belum ada aktivitas tenant.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {mostActive.map((org) => (
                  <li key={org.id}>
                    <Link
                      href={`/platform/organizations/${org.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl px-2 py-1.5 transition hover:bg-canvas-50"
                    >
                      <span className="truncate text-sm font-medium text-ink-900">{org.name}</span>
                      <span className="shrink-0 text-xs text-ink-500">
                        {org._count.pageViews} views · {org._count.products} produk
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
        <div className="flex items-center justify-between border-b border-ink-900/8 px-5 py-4">
          <h2 className="font-semibold text-ink-900">Organisasi Terbaru</h2>
          <Link
            href="/platform/organizations"
            className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:underline"
          >
            Lihat semua <ArrowRight size={14} />
          </Link>
        </div>
        {recentOrgs.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-500">
            Belum ada organisasi. Mulai dengan menambahkan tenant pertama.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-3 font-semibold">Organisasi</th>
                  <th className="px-5 py-3 font-semibold">Langganan</th>
                  <th className="px-5 py-3 font-semibold">Masa Berlaku</th>
                  <th className="px-5 py-3 font-semibold">Admin</th>
                  <th className="px-5 py-3 font-semibold">Produk</th>
                  <th className="px-5 py-3 text-right font-semibold">Dibuat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-900/8">
                {recentOrgs.map((org) => {
                  const expiry = getExpiryBadge(org.subscriptionExpiresAt, org.subscriptionStatus);
                  return (
                  <tr key={org.id} className="transition hover:bg-canvas-50">
                    <td className="px-5 py-3">
                      <Link href={`/platform/organizations/${org.id}`} className="font-medium text-ink-900 hover:underline">
                        {org.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={SUBSCRIPTION_STATUS_TONE[org.subscriptionStatus]}>
                        {SUBSCRIPTION_STATUS_LABEL[org.subscriptionStatus]}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${expiry.className}`}>
                        {expiry.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-ink-600">{org._count.adminUsers}</td>
                    <td className="px-5 py-3 text-ink-600">{org._count.products}</td>
                    <td className="px-5 py-3 text-right text-ink-600">
                      {org.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                  );
                })}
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
