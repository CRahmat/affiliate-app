"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_GRIDLINE, CHART_TEXT_MUTED } from "@/lib/chartColors";
import type { TimeBucket } from "@/lib/analytics/timeRange";

const COLOR = "#4f46e5";

export function TimeSeriesRangeChart({ data, unitLabel = "kunjungan" }: { data: TimeBucket[]; unitLabel?: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="timeSeriesRangeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLOR} stopOpacity={0.18} />
            <stop offset="100%" stopColor={COLOR} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={CHART_GRIDLINE} strokeWidth={1} />
        <XAxis
          dataKey="label"
          tickLine={false}
          axisLine={false}
          minTickGap={24}
          tick={{ fill: CHART_TEXT_MUTED, fontSize: 11 }}
        />
        <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} tick={{ fill: CHART_TEXT_MUTED, fontSize: 12 }} />
        <Tooltip content={<RangeTooltip unitLabel={unitLabel} />} cursor={{ stroke: CHART_GRIDLINE, strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke={COLOR}
          strokeWidth={2}
          fill="url(#timeSeriesRangeFill)"
          dot={false}
          activeDot={{ r: 5, fill: COLOR, stroke: "#fff", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function RangeTooltip({
  active,
  payload,
  unitLabel,
}: {
  active?: boolean;
  payload?: { payload: TimeBucket }[];
  unitLabel: string;
}) {
  if (!active || !payload?.length) return null;
  const bucket = payload[0].payload;
  const topFine = [...bucket.fine].sort((a, b) => b.count - a.count).slice(0, 6);

  return (
    <div className="min-w-[160px] rounded-lg border border-ink-900/10 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-semibold text-ink-900">
        {bucket.count} {unitLabel}
      </p>
      <p className="mb-1.5 text-xs text-ink-500">{bucket.label}</p>
      {topFine.length > 0 && (
        <div className="flex flex-col gap-0.5 border-t border-ink-900/8 pt-1.5">
          {topFine.map((f) => (
            <div key={f.label} className="flex items-center justify-between gap-3 text-[11px] text-ink-500">
              <span>{f.label}</span>
              <span className="font-medium text-ink-700">{f.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
