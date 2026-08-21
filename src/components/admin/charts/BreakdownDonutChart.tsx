"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { chartColorAt } from "@/lib/chartColors";
import type { BreakdownRow } from "@/lib/analytics/queries";

export function BreakdownDonutChart({ data, unit = "kunjungan" }: { data: BreakdownRow[]; unit?: string }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  if (total === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center text-sm text-ink-500">
        Belum ada data.
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="h-[180px] w-[180px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="label"
              innerRadius={54}
              outerRadius={82}
              paddingAngle={2}
              stroke="#fff"
              strokeWidth={2}
            >
              {data.map((entry, index) => (
                <Cell key={entry.label} fill={chartColorAt(index)} />
              ))}
            </Pie>
            <Tooltip content={<BreakdownTooltip total={total} unit={unit} />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className="flex w-full flex-col gap-2">
        {data.slice(0, 6).map((entry, index) => (
          <li key={entry.label} className="flex items-center gap-2.5 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: chartColorAt(index) }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate capitalize text-ink-700">{entry.label}</span>
            <span className="shrink-0 font-semibold text-ink-900">{entry.count}</span>
            <span className="w-10 shrink-0 text-right text-xs text-ink-500">
              {Math.round((entry.count / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BreakdownTooltip({
  active,
  payload,
  total,
  unit,
}: {
  active?: boolean;
  payload?: { name: string; value: number }[];
  total: number;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-ink-900/10 bg-white px-3 py-2 shadow-md">
      <p className="text-sm font-semibold text-ink-900">
        {entry.value} {unit} ({Math.round((entry.value / total) * 100)}%)
      </p>
      <p className="text-xs capitalize text-ink-500">{entry.name}</p>
    </div>
  );
}
