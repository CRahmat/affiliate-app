"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_GRIDLINE, CHART_TEXT_MUTED } from "@/lib/chartColors";

export type TrendPoint = { month: string; count: number };

const BRAND = "#4f46e5";

export function OrgsTrendChart({ data, unitLabel = "organisasi baru" }: { data: TrendPoint[]; unitLabel?: string }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="orgsTrendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={BRAND} stopOpacity={0.18} />
            <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={CHART_GRIDLINE} strokeWidth={1} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_TEXT_MUTED, fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={28}
          allowDecimals={false}
          tick={{ fill: CHART_TEXT_MUTED, fontSize: 12 }}
        />
        <Tooltip content={<TrendTooltip unitLabel={unitLabel} />} cursor={{ stroke: CHART_GRIDLINE, strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke={BRAND}
          strokeWidth={2}
          fill="url(#orgsTrendFill)"
          dot={false}
          activeDot={{ r: 5, fill: BRAND, stroke: "#fff", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function TrendTooltip({
  active,
  payload,
  label,
  unitLabel,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  unitLabel: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-ink-900/10 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-semibold text-ink-900">
        {payload[0].value} {unitLabel}
      </p>
      <p className="text-xs text-ink-500">{label}</p>
    </div>
  );
}
