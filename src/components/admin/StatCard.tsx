import Link from "next/link";
import { TrendingUp, type LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: number | string;
  /** Kalau diisi, kartu jadi tautan. Kalau tidak, kartu tampil statis. */
  href?: string;
  icon: LucideIcon;
  iconBgClass: string;
  iconColorClass: string;
  trendText?: string;
  trendUp?: boolean;
};

export function StatCard({
  label,
  value,
  href,
  icon: Icon,
  iconBgClass,
  iconColorClass,
  trendText,
  trendUp,
}: StatCardProps) {
  const className =
    "group flex flex-col gap-4 rounded-2xl border border-ink-900/8 bg-white p-5 shadow-sm shadow-ink-900/5 transition" +
    (href ? " hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink-900/8" : "");

  const content = (
    <>
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBgClass} ${iconColorClass} transition group-hover:scale-105`}
        >
          <Icon size={17} strokeWidth={2} />
        </div>
        <p className="text-sm font-medium text-ink-500">{label}</p>
      </div>

      <div className="flex items-end justify-between gap-2">
        <p className="text-3xl font-bold tabular-nums text-ink-900">{value}</p>
        {trendText && (
          <span
            className={`mb-0.5 flex items-center gap-1 text-xs font-semibold ${
              trendUp ? "text-emerald-600" : "text-ink-400"
            }`}
          >
            {trendUp && <TrendingUp size={12} />}
            {trendText}
          </span>
        )}
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return <div className={className}>{content}</div>;
}
