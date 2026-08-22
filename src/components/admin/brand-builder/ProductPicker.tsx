"use client";

import { useState } from "react";
import Image from "next/image";
import { Search, X, ChevronUp, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/Input";

export type PickableProduct = { id: string; name: string; imageUrl: string };

export function ProductPicker({
  products,
  selectedIds,
  onChange,
}: {
  products: PickableProduct[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const byId = new Map(products.map((p) => [p.id, p]));
  const selected = selectedIds.map((id) => byId.get(id)).filter((p): p is PickableProduct => !!p);

  const results = query.trim()
    ? products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8)
    : [];

  function add(id: string) {
    if (!selectedIds.includes(id)) onChange([...selectedIds, id]);
    setQuery("");
  }

  function remove(id: string) {
    onChange(selectedIds.filter((sid) => sid !== id));
  }

  function move(index: number, dir: -1 | 1) {
    const next = [...selectedIds];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari produk untuk ditambahkan..."
          className="pl-8"
        />
        {results.length > 0 && (
          <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-xl border border-ink-900/10 bg-white shadow-lg">
            {results.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => add(p.id)}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-canvas-50"
              >
                <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
                  <Image src={p.imageUrl} alt={p.name} fill sizes="32px" className="object-cover" />
                </span>
                <span className="truncate">{p.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {selected.length === 0 ? (
        <p className="text-xs text-ink-400">Belum ada produk dipilih.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {selected.map((p, index) => (
            <li key={p.id} className="flex items-center gap-2.5 rounded-lg border border-ink-900/8 px-2.5 py-1.5">
              <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
                <Image src={p.imageUrl} alt={p.name} fill sizes="32px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-ink-900">{p.name}</span>
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                className="rounded p-1 text-ink-400 hover:bg-ink-900/5 disabled:opacity-30"
                aria-label="Naikkan"
              >
                <ChevronUp size={13} />
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === selected.length - 1}
                className="rounded p-1 text-ink-400 hover:bg-ink-900/5 disabled:opacity-30"
                aria-label="Turunkan"
              >
                <ChevronDown size={13} />
              </button>
              <button
                type="button"
                onClick={() => remove(p.id)}
                className="rounded p-1 text-red-500 hover:bg-red-50"
                aria-label="Hapus"
              >
                <X size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
