"use client";

import { Pencil } from "lucide-react";
import { deletePrivilegeAction } from "@/app/admin/(dashboard)/privileges/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Button } from "@/components/ui/Button";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";

export type PrivilegeListItem = {
  id: string;
  key: string;
  label: string;
  _count: { roles: number };
};

export function PrivilegeTable({ onEdit }: { onEdit: (privilege: PrivilegeListItem) => void }) {
  const renderKey: DataTableSlot<PrivilegeListItem> = (_data, row) => (
    <code className="rounded bg-canvas-50 px-1.5 py-0.5 text-[11px]">{row.key}</code>
  );

  const renderCount: DataTableSlot<PrivilegeListItem> = (_data, row) => (
    <span className="text-ink-600">{row._count.roles}</span>
  );

  const renderActions: DataTableSlot<PrivilegeListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(row)}>
        <Pencil size={12} /> Edit
      </Button>
      <DeleteEntityButton
        id={row.id}
        name={row.label}
        confirmLabel={`Hapus privilege "{name}"? Role yang memakainya akan kehilangan akses menu ini. Tindakan ini tidak bisa dibatalkan.`}
        action={deletePrivilegeAction}
      />
    </div>
  );

  return (
    <AdminDataTable<PrivilegeListItem>
      ajaxUrl="/api/admin/privileges/list"
      emptyMessage="Belum ada privilege."
      columns={[
        { title: "Label", data: "label" },
        { title: "Key", data: "key" },
        { title: "Role", data: "_count.roles", className: "dt-body-center", width: "90px" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "160px" },
      ]}
      slots={{ 1: renderKey, 2: renderCount, 3: renderActions }}
    />
  );
}
