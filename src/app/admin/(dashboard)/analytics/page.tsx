import Image from "next/image";
import Link from "next/link";
import { Users, Eye, MousePointerClick, Percent, Info } from "lucide-react";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { StatCard } from "@/components/admin/StatCard";
import { VisitorsTrendChart } from "@/components/admin/charts/VisitorsTrendChart";
import { BreakdownDonutChart } from "@/components/admin/charts/BreakdownDonutChart";
import { TimeSeriesRangeChart } from "@/components/admin/charts/TimeSeriesRangeChart";
import { TimeRangeTabs } from "@/components/admin/TimeRangeTabs";
import { PurgeAnalyticsButton } from "@/components/admin/PurgeAnalyticsButton";
import { parseRangeKey } from "@/lib/analytics/timeRange";
import {
  RANGE_OPTIONS,
  parseRangeDays,
  getAnalyticsSummary,
  getDailyTrend,
  getTopProducts,
  getTrafficSources,
  getDeviceBreakdown,
  getCountryBreakdown,
  getTopSearches,
  getZeroResultSearches,
  getTimeBucketedTraffic,
  getSourceBreakdown,
} from "@/lib/analytics/queries";

export const metadata = { title: "Analytics — Affiliate App CMS" };
export const dynamic = "force-dynamic";

const SOURCE_LABELS: Record<string, string> = {
  direct: "Langsung",
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  twitter: "X / Twitter",
  google: "Google",
  other: "Lainnya",
};

const DEVICE_LABELS: Record<string, string> = {
  mobile: "Ponsel",
  tablet: "Tablet",
  desktop: "Desktop",
};

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5">
      <h2 className="font-semibold text-ink-900">{title}</h2>
      {subtitle && <p className="text-sm text-ink-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; trafficRange?: string }>;
}) {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "analytics")) return <AccessDenied />;

  const { range, trafficRange } = await searchParams;
  const days = parseRangeDays(range);
  const activeTrafficRange = parseRangeKey(trafficRange);

  const [summary, trend, topProducts, sources, devices, countries, searches, zeroSearches, timeBuckets, sourceBreakdown] =
    await Promise.all([
      getAnalyticsSummary(days),
      getDailyTrend(days),
      getTopProducts(days),
      getTrafficSources(days),
      getDeviceBreakdown(days),
      getCountryBreakdown(days),
      getTopSearches(days),
      getZeroResultSearches(days),
      getTimeBucketedTraffic(activeTrafficRange),
      getSourceBreakdown(days),
    ]);

  const geoAvailable = countries.some((c) => c.label !== "Tidak diketahui");

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Analytics</h1>
          <p className="text-sm text-ink-500">
            Perilaku pengunjung dan performa produk affiliate. Data bersifat anonim &amp; agregat.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {RANGE_OPTIONS.map((option) => (
            <Link
              key={option.days}
              href={`/admin/analytics?range=${option.days}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                option.days === days
                  ? "bg-ink-950 text-white"
                  : "border border-ink-900/15 bg-white text-ink-700 hover:border-ink-900/30"
              }`}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Pengunjung Unik"
          value={summary.uniqueVisitors}
          icon={Users}
          iconBgClass="bg-brand-50"
          iconColorClass="text-brand-600"
          trendText={`${days} hari terakhir`}
        />
        <StatCard
          label="Kunjungan Page"
          value={summary.pageViews}
          icon={Eye}
          iconBgClass="bg-blue-50"
          iconColorClass="text-blue-600"
          trendText={`${summary.productViews} lihat produk`}
        />
        <StatCard
          label="Klik ke Marketplace"
          value={summary.affiliateClicks}
          icon={MousePointerClick}
          iconBgClass="bg-accent-100"
          iconColorClass="text-accent-600"
          trendText={summary.affiliateClicks > 0 ? "Klik affiliate" : "Belum ada klik"}
          trendUp={summary.affiliateClicks > 0}
        />
        <StatCard
          label="Rasio Klik (CTR)"
          value={summary.clickRate === null ? "—" : `${summary.clickRate.toFixed(1)}%`}
          icon={Percent}
          iconBgClass="bg-rose-50"
          iconColorClass="text-rose-600"
          trendText="Klik ÷ lihat produk"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Card title="Tren Kunjungan" subtitle={`Pengunjung unik dan kunjungan halaman, ${days} hari terakhir`}>
            <VisitorsTrendChart data={trend} />
          </Card>
        </div>
        <Card title="Sumber Trafik" subtitle="Dari mana pengunjung datang">
          <BreakdownDonutChart
            data={sources.map((s) => ({ ...s, label: SOURCE_LABELS[s.label] ?? s.label }))}
          />
        </Card>
        <Card title="Admin vs Publik" subtitle="Navigasi panel admin sendiri vs pengunjung storefront">
          <BreakdownDonutChart data={sourceBreakdown} />
        </Card>
      </div>

      <div className="mt-6 rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-ink-900">Trafik per Waktu</h2>
            <p className="text-sm text-ink-500">Jam/hari dengan kunjungan terbanyak — arahkan kursor untuk rincian.</p>
          </div>
          <TimeRangeTabs active={activeTrafficRange} basePath="/admin/analytics" paramName="trafficRange" otherParams={{ range: range }} />
        </div>
        <TimeSeriesRangeChart data={timeBuckets} unitLabel="kunjungan" />
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
        <div className="border-b border-ink-900/8 px-5 py-4">
          <h2 className="font-semibold text-ink-900">Performa Produk</h2>
          <p className="text-sm text-ink-500">
            Diurutkan dari yang paling sering dilihat. CTR tinggi = produk yang benar-benar menarik minat beli.
          </p>
        </div>
        {topProducts.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-ink-500">
            Belum ada data kunjungan produk pada rentang ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <th className="px-5 py-3 font-semibold">Produk</th>
                  <th className="px-5 py-3 font-semibold">Kategori</th>
                  <th className="px-5 py-3 text-right font-semibold">Dilihat</th>
                  <th className="px-5 py-3 text-right font-semibold">Klik</th>
                  <th className="px-5 py-3 text-right font-semibold">CTR</th>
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
                        <span className="max-w-[240px] truncate font-medium text-ink-900">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-ink-500">{product.categoryName}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-ink-900">{product.views}</td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums text-ink-900">{product.clicks}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-ink-500">
                      {product.clickRate === null ? "—" : `${product.clickRate.toFixed(1)}%`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Perangkat" subtitle="Perangkat yang dipakai pengunjung">
          <BreakdownDonutChart
            data={devices.map((d) => ({ ...d, label: DEVICE_LABELS[d.label] ?? d.label }))}
          />
        </Card>

        <Card title="Pencarian Teratas" subtitle="Kata kunci yang paling sering dicari">
          {searches.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">Belum ada pencarian.</p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {searches.map((s) => (
                <li key={s.term} className="flex items-center gap-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-ink-700">{s.term}</span>
                  <span className="shrink-0 font-semibold text-ink-900">{s.count}x</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Pencarian Tanpa Hasil" subtitle="Dicari pengunjung tapi produknya belum ada">
          {zeroSearches.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink-500">
              Tidak ada pencarian yang gagal menemukan produk.
            </p>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {zeroSearches.map((s) => (
                <li key={s.term} className="flex items-center gap-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-ink-700">{s.term}</span>
                  <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                    {s.count}x
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6">
        <Card title="Lokasi Pengunjung" subtitle="Berdasarkan negara">
          {geoAvailable ? (
            <BreakdownDonutChart data={countries} />
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl bg-canvas-50 px-4 py-3 text-sm text-ink-500">
              <Info size={16} className="mt-0.5 shrink-0 text-ink-400" />
              <p>
                Data lokasi belum tersedia. Informasi negara/kota hanya terisi jika situs dijalankan di
                belakang platform yang menyediakan header lokasi (mis. Vercel atau Cloudflare) — saat
                development di localhost, data ini memang kosong.
              </p>
            </div>
          )}
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-900/8 bg-white px-5 py-4 shadow-sm shadow-ink-900/5">
        <div>
          <p className="text-sm font-medium text-ink-900">Perawatan data</p>
          <p className="text-xs text-ink-500">
            Tabel analytics terus bertambah. Bersihkan data lama secara berkala agar database tetap ringan.
          </p>
        </div>
        <PurgeAnalyticsButton />
      </div>
    </div>
  );
}
