"use client";

import Link from "next/link";
import Image from "next/image";
import { Pencil, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { platformDeletePageAction } from "@/app/platform/(dashboard)/organizations/[id]/pages/actions";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";

export type CrossTenantPageListItem = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  themeKey: string;
  _count: { products: number };
  organization: { id: string; name: string };
};

export function CrossTenantPageTable({
  themes,
  organizationId,
  onEdit,
}: {
  themes: { key: string; accent: string }[];
  organizationId?: string;
  onEdit: (page: CrossTenantPageListItem) => void;
}) {
  const accentByKey = new Map(themes.map((t) => [t.key, t.accent]));
  const renderName: DataTableSlot<CrossTenantPageListItem> = (_data, row) => {
    const accent = accentByKey.get(row.themeKey) ?? "#558b2f";
    return (
      <div className="flex items-center gap-3">
        {row.logoUrl ? (
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-ink-900/5">
            <Image src={row.logoUrl} alt={row.name} fill sizes="36px" className="object-cover" />
          </div>
        ) : (
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
            style={{ backgroundColor: accent }}
          >
            {row.name.charAt(0)}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-medium text-ink-900">{row.name}</p>
          <p className="text-xs text-ink-500">/{row.slug}</p>
        </div>
      </div>
    );
  };

  const renderOrganization: DataTableSlot<CrossTenantPageListItem> = (_data, row) => (
    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
      {row.organization.name}
    </span>
  );

  const renderActions: DataTableSlot<CrossTenantPageListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Link href={`/platform/organizations/${row.organization.id}/pages/${row.id}/builder`}>
        <Button type="button" variant="secondary" size="sm">
          <LayoutTemplate size={12} /> Kelola Konten
        </Button>
      </Link>
      <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(row)}>
        <Pencil size={12} /> Edit
      </Button>
      <DeleteEntityButton
        id={row.id}
        name={row.name}
        confirmLabel={`Hapus halaman "{name}"? Tindakan ini tidak bisa dibatalkan.`}
        action={platformDeletePageAction.bind(null, row.organization.id)}
      />
    </div>
  );

  return (
    <AdminDataTable<CrossTenantPageListItem>
      ajaxUrl={`/api/platform/pages/list?organizationId=${organizationId ?? ""}`}
      emptyMessage="Tidak ada halaman yang cocok."
      columns={[
        { title: "Page", data: "name" },
        { title: "Organisasi", data: "organization.name" },
        { title: "Produk", data: "_count.products", className: "dt-body-center", width: "90px" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "260px" },
      ]}
      slots={{ 0: renderName, 1: renderOrganization, 3: renderActions }}
    />
  );
}
