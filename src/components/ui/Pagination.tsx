"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

const ACCENT_CLASS: Record<"brand" | "platform", string> = {
  brand: "bg-brand-600 text-white",
  platform: "bg-indigo-600 text-white",
};

export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  itemLabel = "item",
  pageSizeOptions = [10, 25, 50],
  accent = "brand",
}: {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  itemLabel?: string;
  pageSizeOptions?: number[];
  accent?: "brand" | "platform";
}) {
  if (totalItems === 0) return null;

  const isUnlimited = pageSize <= 0;
  const start = isUnlimited ? 1 : (page - 1) * pageSize + 1;
  const end = isUnlimited ? totalItems : Math.min(page * pageSize, totalItems);
  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-900/8 px-4 py-3 text-xs text-ink-500">
      <div className="flex items-center gap-3">
        <span>
          {start}–{end} dari {totalItems} {itemLabel}
        </span>
        {onPageSizeChange && (
          <label className="flex items-center gap-1.5">
            <span className="hidden sm:inline">Tampilkan</span>
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="rounded-lg border border-ink-900/10 bg-white px-2 py-1 text-xs text-ink-700 outline-none focus:border-brand-400"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size <= 0 ? "Semua" : size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-500 transition hover:bg-ink-900/5 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft size={14} />
          </button>

          {pageNumbers.map((n, i) =>
            n === "…" ? (
              <span key={`ellipsis-${i}`} className="px-1.5 text-ink-400">
                …
              </span>
            ) : (
              <button
                key={n}
                type="button"
                onClick={() => onPageChange(n)}
                className={`flex h-7 min-w-7 items-center justify-center rounded-lg px-1.5 font-medium transition ${
                  n === page ? ACCENT_CLASS[accent] : "text-ink-600 hover:bg-ink-900/5"
                }`}
              >
                {n}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-500 transition hover:bg-ink-900/5 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Halaman berikutnya"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function getPageNumbers(page: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = new Set<number>([1, totalPages, page, page - 1, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);

  const result: (number | "…")[] = [];
  let prev = 0;
  for (const n of sorted) {
    if (prev && n - prev > 1) result.push("…");
    result.push(n);
    prev = n;
  }
  return result;
}
