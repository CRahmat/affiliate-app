"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "terbaru", label: "Terbaru" },
  { value: "termurah", label: "Harga Termurah" },
  { value: "termahal", label: "Harga Termahal" },
  { value: "nama", label: "Nama A-Z" },
];

export function ProductFilterBar({
  categories,
  platforms,
  category,
  platform,
  sort,
}: {
  categories: { name: string; slug: string }[];
  platforms: { name: string; slug: string }[];
  category?: string;
  platform?: string;
  sort?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/produk${params.toString() ? `?${params.toString()}` : ""}`);
  }

  const selectClass =
    "rounded-full border border-ink-900/15 bg-white py-2 pl-3.5 pr-8 text-sm text-ink-700 outline-none transition focus:border-ink-900/30";

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <SlidersHorizontal size={13} /> Filter
      </span>

      <select
        value={category ?? ""}
        onChange={(e) => updateParam("category", e.target.value)}
        className={selectClass}
        aria-label="Filter kategori"
      >
        <option value="">Semua Kategori</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        value={platform ?? ""}
        onChange={(e) => updateParam("platform", e.target.value)}
        className={selectClass}
        aria-label="Filter platform"
      >
        <option value="">Semua Platform</option>
        {platforms.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.name}
          </option>
        ))}
      </select>

      <select
        value={sort ?? "terbaru"}
        onChange={(e) => updateParam("sort", e.target.value)}
        className={selectClass}
        aria-label="Urutkan"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
