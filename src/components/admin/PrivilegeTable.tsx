"use client";

import { Pencil } from "lucide-react";
import { deletePrivilegeAction } from "@/app/admin/(dashboard)/privileges/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Button } from "@/components/ui/Button";

export type PrivilegeListItem = {
  id: string;
  key: string;
  label: string;
  _count: { roles: number };
};

export function PrivilegeTable({
  privileges,
  onEdit,
}: {
  privileges: PrivilegeListItem[];
  onEdit: (privilege: PrivilegeListItem) => void;
}) {
  if (privileges.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Belum ada privilege. Klik &quot;Tambah Privilege&quot; untuk membuat privilege pertama.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <ul className="divide-y divide-ink-900/8">
        {privileges.map((privilege) => (
          <li key={privilege.id} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink-900">{privilege.label}</p>
              <p className="text-xs text-ink-500">
                key: <code className="rounded bg-canvas-50 px-1 py-0.5">{privilege.key}</code> ·{" "}
                {privilege._count.roles} role
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(privilege)}>
                <Pencil size={12} /> Edit
              </Button>
              <DeleteEntityButton
                id={privilege.id}
                name={privilege.label}
                confirmLabel={`Hapus privilege "{name}"? Role yang memakainya akan kehilangan akses menu ini. Tindakan ini tidak bisa dibatalkan.`}
                action={deletePrivilegeAction}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
