"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { UserTable, type UserListItem } from "@/components/admin/UserTable";
import { UserForm } from "@/components/admin/UserForm";
import {
  createUserAction,
  updateUserAction,
  deleteUserAction,
  type UserFormState,
} from "@/app/admin/(dashboard)/users/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; user: UserListItem } | null;
type UserAction = (prevState: UserFormState, formData: FormData) => Promise<UserFormState>;

export function UsersManager({
  roles,
  currentUserId,
  basePath = "/admin/users",
  organizationId,
  createAction = createUserAction,
  updateAction = updateUserAction,
  deleteAction = deleteUserAction,
  theme = "tenant",
}: {
  roles: { id: string; name: string }[];
  currentUserId: string;
  basePath?: string;
  /** Diisi hanya saat dibuka Platform Admin lewat mode override (lihat organizationOverride.ts). */
  organizationId?: string;
  createAction?: UserAction;
  updateAction?: UserAction;
  deleteAction?: (formData: FormData) => Promise<{ error?: string } | void>;
  theme?: "tenant" | "platform";
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);
  const buttonVariant = theme === "platform" ? "platform" : "primary";

  useEffect(() => {
    if (wantsNew) router.replace(basePath);
  }, [wantsNew, router, basePath]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Pengguna</h1>
          <p className="text-sm text-ink-500">Kelola akun admin yang bisa mengakses CMS ini.</p>
        </div>
        <Button type="button" variant={buttonVariant} className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Pengguna
        </Button>
      </div>

      <UserTable
        currentUserId={currentUserId}
        organizationId={organizationId}
        onEdit={(user) => setModal({ mode: "edit", user })}
        deleteAction={deleteAction}
      />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Pengguna" : "Tambah Pengguna"}
      >
        {modal?.mode === "edit" ? (
          <UserForm
            key={modal.user.id}
            action={updateAction}
            submitLabel="Simpan Perubahan"
            submitVariant={buttonVariant}
            roles={roles}
            passwordOptional
            defaultValues={{
              id: modal.user.id,
              name: modal.user.name,
              email: modal.user.email,
              roleId: modal.user.role.id,
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <UserForm
            key="new"
            action={createAction}
            submitLabel="Simpan Pengguna"
            submitVariant={buttonVariant}
            roles={roles}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
