"use client";

import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

export function CrossTenantFilterBar({
  organizations,
  searchPlaceholder = "Cari...",
}: {
  organizations: { id: string; name: string }[];
  searchPlaceholder?: string;
}) {
  const searchParams = useSearchParams();

  return (
    <form method="GET" className="mb-4 flex flex-wrap items-center gap-3">
      <div className="relative max-w-xs flex-1">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          name="q"
          type="search"
          defaultValue={searchParams.get("q") ?? ""}
          placeholder={searchPlaceholder}
          className="w-full rounded-xl border border-ink-900/10 bg-canvas-50 py-2 pl-9 pr-3 text-sm text-ink-900 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
        />
      </div>
      <Select
        name="org"
        defaultValue={searchParams.get("org") ?? ""}
        className="w-48"
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
      >
        <option value="">Semua Tenant</option>
        {organizations.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name}
          </option>
        ))}
      </Select>
      <Button type="submit" variant="secondary" size="sm">
        Cari
      </Button>
    </form>
  );
}
