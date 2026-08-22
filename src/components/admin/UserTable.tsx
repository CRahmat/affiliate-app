"use client";

import { Pencil } from "lucide-react";
import { deleteUserAction } from "@/app/admin/(dashboard)/users/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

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

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <ul className="divide-y divide-ink-900/8">
        {users.map((user) => (
          <li key={user.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white shadow-sm shadow-brand-600/20">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate font-medium text-ink-900">
                {user.name}
                {user.id === currentUserId && (
                  <span className="rounded-full bg-ink-900/5 px-1.5 py-0.5 text-[10px] font-normal text-ink-500">
                    kamu
                  </span>
                )}
              </p>
              <p className="truncate text-xs text-ink-500">{user.email}</p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <Badge tone="brand">{user.role.name}</Badge>
              <p className="text-[11px] text-ink-400">
                {user.lastLoginAt
                  ? `Login ${new Date(user.lastLoginAt).toLocaleDateString("id-ID")}`
                  : "Belum pernah login"}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(user)}>
                <Pencil size={12} /> Edit
              </Button>
              {user.id !== currentUserId && (
                <DeleteEntityButton
                  id={user.id}
                  name={user.name}
                  confirmLabel={`Hapus pengguna "{name}"? Tindakan ini tidak bisa dibatalkan.`}
                  action={deleteAction}
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
