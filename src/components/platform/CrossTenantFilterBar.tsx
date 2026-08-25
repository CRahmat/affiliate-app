"use client";

import { useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/Select";

// Kotak pencarian bebas dihapus dari sini karena sudah ada kotak "Search:" bawaan
// DataTables.net di atas tabel (lihat AdminDataTable/DataTableInner) — pencarian di
// situ langsung query ke database lewat mode server-side, jadi tidak perlu duplikat
// di sini. Filter tenant tetap di sini karena bukan pencarian teks: dikirim sebagai
// query param `organizationId` ke `ajaxUrl` tabel (lihat CrossTenant*Table.tsx).
export function CrossTenantFilterBar({ organizations }: { organizations: { id: string; name: string }[] }) {
  const searchParams = useSearchParams();

  return (
    <form method="GET" className="mb-4 flex flex-wrap items-center gap-3">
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
    </form>
  );
}
