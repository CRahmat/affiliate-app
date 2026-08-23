"use client";

import { Pencil } from "lucide-react";
import { deleteRoleAction } from "@/app/admin/(dashboard)/roles/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";

export type RoleListItem = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { users: number };
  privileges: { privilege: { id: string; key: string; label: string } }[];
};

export function RoleTable({
  roles,
  onEdit,
}: {
  roles: RoleListItem[];
  onEdit: (role: RoleListItem) => void;
}) {
  if (roles.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Belum ada role. Klik &quot;Tambah Role&quot; untuk membuat role pertama.
      </div>
    );
  }

  const renderName: DataTableSlot<RoleListItem> = (_data, row) => (
    <div>
      <p className="font-medium text-ink-900">{row.name}</p>
      {row.description && <p className="mt-0.5 text-xs text-ink-500">{row.description}</p>}
    </div>
  );

  const renderPrivileges: DataTableSlot<RoleListItem> = (_data, row) => (
    <div className="flex flex-wrap gap-1">
      {row.privileges.length === 0 ? (
        <span className="text-xs text-ink-400">Belum ada menu diaktifkan</span>
      ) : (
        row.privileges.map((rp) => (
          <span
            key={rp.privilege.id}
            className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700"
          >
            {rp.privilege.label}
          </span>
        ))
      )}
    </div>
  );

  const renderUsers: DataTableSlot<RoleListItem> = (_data, row) => (
    <Badge tone="neutral">{row._count.users}</Badge>
  );

  const renderActions: DataTableSlot<RoleListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(row)}>
        <Pencil size={12} /> Edit
      </Button>
      <DeleteEntityButton
        id={row.id}
        name={row.name}
        confirmLabel={`Hapus role "{name}"? Tindakan ini tidak bisa dibatalkan.`}
        action={deleteRoleAction}
      />
    </div>
  );

  return (
    <AdminDataTable
      data={roles}
      emptyMessage="Belum ada role."
      columns={[
        { title: "Role", data: "name" },
        { title: "Menu Diaktifkan", data: null, orderable: false, searchable: false },
        { title: "Pengguna", data: "_count.users", className: "dt-body-center", width: "90px" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "160px" },
      ]}
      slots={{ 0: renderName, 1: renderPrivileges, 2: renderUsers, 3: renderActions }}
    />
  );
}
