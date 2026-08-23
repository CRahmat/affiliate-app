"use client";

import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { platformDeletePlatformAction } from "@/app/platform/(dashboard)/organizations/[id]/platforms/actions";
import { platformBadgeClass } from "@/lib/platformColors";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";

export type CrossTenantPlatformListItem = {
  id: string;
  name: string;
  slug: string;
  color: string;
  _count: { productLinks: number };
  organization: { id: string; name: string };
};

export function CrossTenantPlatformTable({
  platforms,
  onEdit,
}: {
  platforms: CrossTenantPlatformListItem[];
  onEdit: (platform: CrossTenantPlatformListItem) => void;
}) {
  if (platforms.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Tidak ada platform yang cocok.
      </div>
    );
  }

  const renderName: DataTableSlot<CrossTenantPlatformListItem> = (_data, row) => (
    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${platformBadgeClass(row.color)}`}>
      {row.name}
    </span>
  );

  const renderOrganization: DataTableSlot<CrossTenantPlatformListItem> = (_data, row) => (
    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
      {row.organization.name}
    </span>
  );

  const renderActions: DataTableSlot<CrossTenantPlatformListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(row)}>
        <Pencil size={12} /> Edit
      </Button>
      <DeleteEntityButton
        id={row.id}
        name={row.name}
        confirmLabel={`Hapus platform "{name}"? Tindakan ini tidak bisa dibatalkan.`}
        action={platformDeletePlatformAction.bind(null, row.organization.id)}
      />
    </div>
  );

  return (
    <AdminDataTable
      data={platforms}
      emptyMessage="Tidak ada platform yang cocok."
      columns={[
        { title: "Platform", data: "name" },
        { title: "Slug", data: "slug" },
        { title: "Organisasi", data: "organization.name" },
        { title: "Produk", data: "_count.productLinks", className: "dt-body-center", width: "90px" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "160px" },
      ]}
      slots={{ 0: renderName, 2: renderOrganization, 4: renderActions }}
    />
  );
}
