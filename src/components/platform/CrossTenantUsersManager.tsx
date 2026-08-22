"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { UserForm } from "@/components/admin/UserForm";
import {
  CrossTenantUserTable,
  type CrossTenantUserListItem,
} from "@/components/platform/CrossTenantUserTable";
import { CrossTenantFilterBar } from "@/components/platform/CrossTenantFilterBar";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/ui/FormField";
import {
  platformCreateUserAction,
  platformUpdateUserAction,
} from "@/app/platform/(dashboard)/organizations/[id]/users/actions";
import { getUserFormOptionsAction } from "@/app/platform/(dashboard)/users/actions";

type ModalState = { mode: "create" } | { mode: "edit"; user: CrossTenantUserListItem } | null;

export function CrossTenantUsersManager({
  users,
  organizations,
}: {
  users: CrossTenantUserListItem[];
  organizations: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [modal, setModal] = useState<ModalState>(null);
  const [createOrgId, setCreateOrgId] = useState("");
  const [roles, setRoles] = useState<{ id: string; name: string }[] | null>(null);

  const activeOrgId = modal?.mode === "edit" ? modal.user.organization.id : createOrgId;

  useEffect(() => {
    if (!modal || !activeOrgId) return;
    let cancelled = false;
    getUserFormOptionsAction(activeOrgId).then((result) => {
      if (!cancelled) setRoles(result.roles);
    });
    return () => {
      cancelled = true;
    };
  }, [modal, activeOrgId]);

  function closeModal() {
    setModal(null);
    setCreateOrgId("");
    setRoles(null);
  }

  function handleSuccess() {
    closeModal();
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Pengguna</h1>
          <p className="text-sm text-ink-500">Kelola akun admin dari seluruh tenant.</p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Pengguna
        </Button>
      </div>

      <CrossTenantFilterBar organizations={organizations} searchPlaceholder="Cari nama atau email..." />

      <CrossTenantUserTable users={users} onEdit={(user) => setModal({ mode: "edit", user })} />

      <Modal
        open={modal !== null}
        onClose={closeModal}
        title={modal?.mode === "edit" ? "Edit Pengguna" : "Tambah Pengguna"}
      >
        {modal?.mode === "create" && !createOrgId && (
          <FormField label="Pilih Tenant" hint="Pengguna baru akan ditambahkan untuk tenant ini.">
            <Select value={createOrgId} onChange={(e) => setCreateOrgId(e.target.value)}>
              <option value="" disabled>
                Pilih tenant...
              </option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </Select>
          </FormField>
        )}

        {modal && activeOrgId && !roles && (
          <p className="py-6 text-center text-sm text-ink-500">Memuat data tenant...</p>
        )}

        {modal?.mode === "edit" && roles && (
          <UserForm
            key={modal.user.id}
            action={platformUpdateUserAction.bind(null, modal.user.organization.id)}
            submitLabel="Simpan Perubahan"
            submitVariant="platform"
            roles={roles}
            passwordOptional
            defaultValues={{
              id: modal.user.id,
              name: modal.user.name,
              email: modal.user.email,
              roleId: modal.user.role.id,
            }}
            onSuccess={handleSuccess}
            onCancel={closeModal}
          />
        )}

        {modal?.mode === "create" && createOrgId && roles && (
          <UserForm
            key={createOrgId}
            action={platformCreateUserAction.bind(null, createOrgId)}
            submitLabel="Simpan Pengguna"
            submitVariant="platform"
            roles={roles}
            onSuccess={handleSuccess}
            onCancel={closeModal}
          />
        )}
      </Modal>
    </div>
  );
}
