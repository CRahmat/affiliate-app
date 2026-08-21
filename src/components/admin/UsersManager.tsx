"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { UserTable, type UserListItem } from "@/components/admin/UserTable";
import { UserForm } from "@/components/admin/UserForm";
import { createUserAction, updateUserAction } from "@/app/admin/(dashboard)/users/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; user: UserListItem } | null;

export function UsersManager({
  users,
  roles,
  currentUserId,
}: {
  users: UserListItem[];
  roles: { id: string; name: string }[];
  currentUserId: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

  useEffect(() => {
    if (wantsNew) router.replace("/admin/users");
  }, [wantsNew, router]);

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
        <Button type="button" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Pengguna
        </Button>
      </div>

      <UserTable users={users} currentUserId={currentUserId} onEdit={(user) => setModal({ mode: "edit", user })} />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Pengguna" : "Tambah Pengguna"}
      >
        {modal?.mode === "edit" ? (
          <UserForm
            key={modal.user.id}
            action={updateUserAction}
            submitLabel="Simpan Perubahan"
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
            action={createUserAction}
            submitLabel="Simpan Pengguna"
            roles={roles}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
