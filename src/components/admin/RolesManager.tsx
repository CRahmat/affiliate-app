"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { RoleTable, type RoleListItem } from "@/components/admin/RoleTable";
import { RoleForm } from "@/components/admin/RoleForm";
import { createRoleAction, updateRoleAction } from "@/app/admin/(dashboard)/roles/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type PrivilegeOption = { id: string; key: string; label: string };
type ModalState = { mode: "create" } | { mode: "edit"; role: RoleListItem } | null;

export function RolesManager({
  roles,
  privileges,
}: {
  roles: RoleListItem[];
  privileges: PrivilegeOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

  useEffect(() => {
    if (wantsNew) router.replace("/admin/roles");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Role</h1>
          <p className="text-sm text-ink-500">
            Kelola role pengguna dan menu apa saja yang bisa diakses tiap role.
          </p>
        </div>
        <Button type="button" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Role
        </Button>
      </div>

      <RoleTable roles={roles} onEdit={(role) => setModal({ mode: "edit", role })} />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Role" : "Tambah Role"}
        size="lg"
      >
        {modal?.mode === "edit" ? (
          <RoleForm
            key={modal.role.id}
            action={updateRoleAction}
            submitLabel="Simpan Perubahan"
            privileges={privileges}
            defaultValues={{
              id: modal.role.id,
              name: modal.role.name,
              description: modal.role.description,
              privilegeIds: modal.role.privileges.map((rp) => rp.privilege.id),
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <RoleForm
            key="new"
            action={createRoleAction}
            submitLabel="Simpan Role"
            privileges={privileges}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
