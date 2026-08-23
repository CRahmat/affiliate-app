"use client";

import { Pencil } from "lucide-react";
import { deleteUserAction } from "@/app/admin/(dashboard)/users/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";

export type UserListItem = {
  id: string;
  name: string;
  email: string;
  role: { id: string; name: string };
  lastLoginAt: Date | null;
};

export function UserTable({
  users,
  currentUserId,
  onEdit,
  deleteAction = deleteUserAction,
}: {
  users: UserListItem[];
  currentUserId: string;
  onEdit: (user: UserListItem) => void;
  deleteAction?: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  if (users.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Belum ada pengguna lain.
      </div>
    );
  }

  const renderName: DataTableSlot<UserListItem> = (_data, row) => (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white shadow-sm shadow-brand-600/20">
        {row.name.charAt(0).toUpperCase()}
      </div>
      <p className="flex items-center gap-1.5 font-medium text-ink-900">
        {row.name}
        {row.id === currentUserId && (
          <span className="rounded-full bg-ink-900/5 px-1.5 py-0.5 text-[10px] font-normal text-ink-500">
            kamu
          </span>
        )}
      </p>
    </div>
  );

  const renderRole: DataTableSlot<UserListItem> = (_data, row) => <Badge tone="brand">{row.role.name}</Badge>;

  const renderLastLogin: DataTableSlot<UserListItem> = (_data, row) => (
    <span className="text-xs text-ink-500">
      {row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleDateString("id-ID") : "Belum pernah login"}
    </span>
  );

  const renderActions: DataTableSlot<UserListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(row)}>
        <Pencil size={12} /> Edit
      </Button>
      {row.id !== currentUserId && (
        <DeleteEntityButton
          id={row.id}
          name={row.name}
          confirmLabel={`Hapus pengguna "{name}"? Tindakan ini tidak bisa dibatalkan.`}
          action={deleteAction}
        />
      )}
    </div>
  );

  return (
    <AdminDataTable
      data={users.map((u) => ({ ...u, lastLoginSort: u.lastLoginAt ? new Date(u.lastLoginAt).getTime() : 0 }))}
      emptyMessage="Belum ada pengguna lain."
      columns={[
        { title: "Nama", data: "name" },
        { title: "Email", data: "email" },
        { title: "Role", data: "role.name" },
        { title: "Login Terakhir", data: "lastLoginSort", type: "num" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "160px" },
      ]}
      slots={{ 0: renderName, 2: renderRole, 3: renderLastLogin, 4: renderActions }}
    />
  );
}
