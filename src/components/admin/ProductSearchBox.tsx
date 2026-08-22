"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function ProductSearchBox({
  defaultValue,
  basePath = "/admin/products",
}: {
  defaultValue?: string;
  basePath?: string;
}) {
  const router = useRouter();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const value = (new FormData(e.currentTarget).get("q") ?? "").toString().trim();
        router.push(value ? `${basePath}?search=${encodeURIComponent(value)}` : basePath);
      }}
      className="relative w-full max-w-xs"
    >
      <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
      <input
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Cari produk..."
        className="w-full rounded-xl border border-ink-900/10 py-2 pl-9 pr-3 text-sm text-ink-900 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
      />
    </form>
  );
}
