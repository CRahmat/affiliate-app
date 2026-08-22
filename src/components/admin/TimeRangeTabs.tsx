import Link from "next/link";
import { TIME_RANGES, type RangeKey } from "@/lib/analytics/timeRange";

export function TimeRangeTabs({
  active,
  basePath,
  paramName,
  otherParams = {},
}: {
  active: RangeKey;
  basePath: string;
  paramName: string;
  otherParams?: Record<string, string | undefined>;
}) {
  const extra = Object.entries(otherParams)
    .filter(([, v]) => v)
    .map(([k, v]) => `&${k}=${encodeURIComponent(v!)}`)
    .join("");

  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl border border-ink-900/8 bg-canvas-50 p-1">
      {TIME_RANGES.map((range) => (
        <Link
          key={range.value}
          href={`${basePath}?${paramName}=${range.value}${extra}`}
          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
            range.value === active ? "bg-white text-brand-700 shadow-sm shadow-ink-900/5" : "text-ink-500 hover:text-ink-900"
          }`}
        >
          {range.label}
        </Link>
      ))}
    </div>
  );
}
