"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CHART_GRIDLINE, CHART_TEXT_MUTED, chartColorAt } from "@/lib/chartColors";
import type { DailyPoint } from "@/lib/analytics/queries";

const VISITORS_COLOR = chartColorAt(0);
const VIEWS_COLOR = chartColorAt(1);

export function VisitorsTrendChart({ data }: { data: DailyPoint[] }) {
  const hasData = data.some((d) => d.views > 0);

  if (!hasData) {
    return (
      <div className="flex h-[240px] items-center justify-center text-sm text-ink-500">
        Belum ada kunjungan pada rentang ini.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={240}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <defs>
          <linearGradient id="visitorsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={VISITORS_COLOR} stopOpacity={0.18} />
            <stop offset="100%" stopColor={VISITORS_COLOR} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="viewsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={VIEWS_COLOR} stopOpacity={0.14} />
            <stop offset="100%" stopColor={VIEWS_COLOR} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={CHART_GRIDLINE} strokeWidth={1} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: CHART_TEXT_MUTED, fontSize: 11 }} minTickGap={20} />
        <YAxis tickLine={false} axisLine={false} width={28} allowDecimals={false} tick={{ fill: CHART_TEXT_MUTED, fontSize: 12 }} />
        <Tooltip content={<VisitorsTooltip />} cursor={{ stroke: CHART_GRIDLINE, strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="views"
          stroke={VIEWS_COLOR}
          strokeWidth={2}
          fill="url(#viewsFill)"
          dot={false}
          activeDot={{ r: 4, fill: VIEWS_COLOR, stroke: "#fff", strokeWidth: 2 }}
        />
        <Area
          type="monotone"
          dataKey="visitors"
          stroke={VISITORS_COLOR}
          strokeWidth={2}
          fill="url(#visitorsFill)"
          dot={false}
          activeDot={{ r: 4, fill: VISITORS_COLOR, stroke: "#fff", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function VisitorsTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { dataKey: string; value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const views = payload.find((p) => p.dataKey === "views")?.value ?? 0;
  const visitors = payload.find((p) => p.dataKey === "visitors")?.value ?? 0;

  return (
    <div className="rounded-lg border border-ink-900/10 bg-white px-3 py-2 shadow-md">
      <p className="text-xs text-ink-500">{label}</p>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink-900">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: VISITORS_COLOR }} aria-hidden />
        {visitors} pengunjung
      </p>
      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-900">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: VIEWS_COLOR }} aria-hidden />
        {views} kunjungan
      </p>
    </div>
  );
}
