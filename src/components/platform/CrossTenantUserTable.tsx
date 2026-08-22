"use client";

import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { platformDeleteUserAction } from "@/app/platform/(dashboard)/organizations/[id]/users/actions";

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

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>Daftar pengguna</span>
        <span>{users.length} pengguna</span>
      </div>
      <ul className="divide-y divide-ink-900/8">
        {users.map((user) => (
          <li key={user.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white shadow-sm shadow-brand-600/20">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink-900">{user.name}</p>
              <p className="truncate text-xs text-ink-500">{user.email}</p>
            </div>

            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {user.organization.name}
            </span>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <Badge tone="brand">{user.role.name}</Badge>
              <p className="text-[11px] text-ink-400">
                {user.lastLoginAt ? `Login ${new Date(user.lastLoginAt).toLocaleDateString("id-ID")}` : "Belum pernah login"}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(user)}>
                <Pencil size={12} /> Edit
              </Button>
              <DeleteEntityButton
                id={user.id}
                name={user.name}
                confirmLabel={`Hapus pengguna "{name}"? Tindakan ini tidak bisa dibatalkan.`}
                action={platformDeleteUserAction.bind(null, user.organization.id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
