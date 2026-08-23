"use client";

import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { platformDeleteUserAction } from "@/app/platform/(dashboard)/organizations/[id]/users/actions";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";

export type CrossTenantUserListItem = {
  id: string;
  name: string;
  email: string;
  role: { id: string; name: string };
  lastLoginAt: Date | null;
  organization: { id: string; name: string };
};

export function CrossTenantUserTable({
  users,
  onEdit,
}: {
  users: CrossTenantUserListItem[];
  onEdit: (user: CrossTenantUserListItem) => void;
}) {
  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Tidak ada pengguna yang cocok.
      </div>
    );
  }

  const renderName: DataTableSlot<CrossTenantUserListItem> = (_data, row) => (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white shadow-sm shadow-brand-600/20">
        {row.name.charAt(0).toUpperCase()}
      </div>
      <p className="font-medium text-ink-900">{row.name}</p>
    </div>
  );

  const renderOrganization: DataTableSlot<CrossTenantUserListItem> = (_data, row) => (
    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
      {row.organization.name}
    </span>
  );

  const renderRole: DataTableSlot<CrossTenantUserListItem> = (_data, row) => (
    <Badge tone="brand">{row.role.name}</Badge>
  );

  const renderLastLogin: DataTableSlot<CrossTenantUserListItem> = (_data, row) => (
    <span className="text-xs text-ink-500">
      {row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleDateString("id-ID") : "Belum pernah login"}
    </span>
  );

  const renderActions: DataTableSlot<CrossTenantUserListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(row)}>
        <Pencil size={12} /> Edit
      </Button>
      <DeleteEntityButton
        id={row.id}
        name={row.name}
        confirmLabel={`Hapus pengguna "{name}"? Tindakan ini tidak bisa dibatalkan.`}
        action={platformDeleteUserAction.bind(null, row.organization.id)}
      />
    </div>
  );

  return (
    <AdminDataTable
      data={users.map((u) => ({ ...u, lastLoginSort: u.lastLoginAt ? new Date(u.lastLoginAt).getTime() : 0 }))}
      emptyMessage="Tidak ada pengguna yang cocok."
      columns={[
        { title: "Nama", data: "name" },
        { title: "Email", data: "email" },
        { title: "Organisasi", data: "organization.name" },
        { title: "Role", data: "role.name" },
        { title: "Login Terakhir", data: "lastLoginSort", type: "num" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "160px" },
      ]}
      slots={{ 0: renderName, 2: renderOrganization, 3: renderRole, 4: renderLastLogin, 5: renderActions }}
    />
  );
}
