"use client";

import { Pencil } from "lucide-react";
import { deleteRoleAction } from "@/app/admin/(dashboard)/roles/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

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

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <ul className="divide-y divide-ink-900/8">
        {roles.map((role) => (
          <li key={role.id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-ink-900">{role.name}</p>
                <Badge tone="neutral">{role._count.users} pengguna</Badge>
              </div>
              {role.description && <p className="mt-0.5 text-xs text-ink-500">{role.description}</p>}
              <div className="mt-1.5 flex flex-wrap gap-1">
                {role.privileges.length === 0 ? (
                  <span className="text-xs text-ink-400">Belum ada menu diaktifkan</span>
                ) : (
                  role.privileges.map((rp) => (
                    <span
                      key={rp.privilege.id}
                      className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-semibold text-brand-700"
                    >
                      {rp.privilege.label}
                    </span>
                  ))
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
              <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(role)}>
                <Pencil size={12} /> Edit
              </Button>
              <DeleteEntityButton
                id={role.id}
                name={role.name}
                confirmLabel={`Hapus role "{name}"? Tindakan ini tidak bisa dibatalkan.`}
                action={deleteRoleAction}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
