export type RangeKey = "1D" | "1W" | "1M" | "3M" | "YTD" | "1Y" | "3Y" | "5Y";

export const TIME_RANGES: { value: RangeKey; label: string }[] = [
  { value: "1D", label: "1D" },
  { value: "1W", label: "1W" },
  { value: "1M", label: "1M" },
  { value: "3M", label: "3M" },
  { value: "YTD", label: "YTD" },
  { value: "1Y", label: "1Y" },
  { value: "3Y", label: "3Y" },
  { value: "5Y", label: "5Y" },
];

export const DEFAULT_RANGE: RangeKey = "1D";

export function parseRangeKey(value: string | undefined): RangeKey {
  return (TIME_RANGES.find((r) => r.value === value)?.value ?? DEFAULT_RANGE) as RangeKey;
}

export type BucketUnit = "hour" | "day" | "week" | "month";
type FineUnit = "minute" | "hour" | "day" | "week";

const DAY_MS = 24 * 60 * 60 * 1000;

export function getRangeWindow(range: RangeKey): { start: Date; bucketUnit: BucketUnit; fineUnit: FineUnit } {
  const now = new Date();
  switch (range) {
    case "1D":
      return { start: new Date(now.getTime() - DAY_MS), bucketUnit: "hour", fineUnit: "minute" };
    case "1W":
      return { start: new Date(now.getTime() - 7 * DAY_MS), bucketUnit: "day", fineUnit: "hour" };
    case "1M":
      return { start: new Date(now.getTime() - 30 * DAY_MS), bucketUnit: "day", fineUnit: "hour" };
    case "3M":
      return { start: new Date(now.getTime() - 90 * DAY_MS), bucketUnit: "week", fineUnit: "day" };
    case "YTD":
      return { start: new Date(now.getFullYear(), 0, 1), bucketUnit: "week", fineUnit: "day" };
    case "1Y":
      return { start: new Date(now.getTime() - 365 * DAY_MS), bucketUnit: "month", fineUnit: "week" };
    case "3Y":
      return { start: new Date(now.getTime() - 3 * 365 * DAY_MS), bucketUnit: "month", fineUnit: "week" };
    case "5Y":
      return { start: new Date(now.getTime() - 5 * 365 * DAY_MS), bucketUnit: "month", fineUnit: "week" };
  }
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function startOfHour(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours());
}
function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function startOfWeek(d: Date): Date {
  const day = startOfDay(d);
  const weekday = (day.getDay() + 6) % 7; // Senin = 0
  day.setDate(day.getDate() - weekday);
  return day;
}
function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function startOfTenMinutes(d: Date): Date {
  const minutes = Math.floor(d.getMinutes() / 10) * 10;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), minutes);
}

function bucketKeyStart(d: Date, unit: BucketUnit | FineUnit): Date {
  switch (unit) {
    case "minute":
      return startOfTenMinutes(d);
    case "hour":
      return startOfHour(d);
    case "day":
      return startOfDay(d);
    case "week":
      return startOfWeek(d);
    case "month":
      return startOfMonth(d);
  }
}

function formatLabel(d: Date, unit: BucketUnit | FineUnit): string {
  switch (unit) {
    case "minute":
      return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    case "hour":
      return `${String(d.getHours()).padStart(2, "0")}:00`;
    case "day":
    case "week":
      return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    case "month":
      return `${MONTH_LABELS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
  }
}

export type TimeBucket = { label: string; count: number; fine: { label: string; count: number }[] };

/** Bucket a list of raw timestamps into the display granularity, plus a finer breakdown per bucket for tooltips. */
export function bucketTimestamps(dates: Date[], range: RangeKey): TimeBucket[] {
  const { start, bucketUnit, fineUnit } = getRangeWindow(range);
  const now = new Date();

  const slots: { key: number; date: Date }[] = [];
  const cursor = bucketKeyStart(start, bucketUnit);
  while (cursor.getTime() <= now.getTime()) {
    slots.push({ key: cursor.getTime(), date: new Date(cursor) });
    if (bucketUnit === "hour") cursor.setHours(cursor.getHours() + 1);
    else if (bucketUnit === "day") cursor.setDate(cursor.getDate() + 1);
    else if (bucketUnit === "week") cursor.setDate(cursor.getDate() + 7);
    else cursor.setMonth(cursor.getMonth() + 1);
  }

  const byBucket = new Map<number, Date[]>();
  for (const slot of slots) byBucket.set(slot.key, []);

  for (const date of dates) {
    if (date.getTime() < start.getTime()) continue;
    const key = bucketKeyStart(date, bucketUnit).getTime();
    byBucket.get(key)?.push(date);
  }

  return slots.map((slot) => {
    const bucketDates = byBucket.get(slot.key) ?? [];

    const fineMap = new Map<number, number>();
    for (const d of bucketDates) {
      const fineKey = bucketKeyStart(d, fineUnit).getTime();
      fineMap.set(fineKey, (fineMap.get(fineKey) ?? 0) + 1);
    }
    const fine = Array.from(fineMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([key, count]) => ({ label: formatLabel(new Date(key), fineUnit), count }));

    return { label: formatLabel(slot.date, bucketUnit), count: bucketDates.length, fine };
  });
}
