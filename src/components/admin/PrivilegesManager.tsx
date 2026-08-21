"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { PrivilegeTable, type PrivilegeListItem } from "@/components/admin/PrivilegeTable";
import { PrivilegeForm } from "@/components/admin/PrivilegeForm";
import { createPrivilegeAction, updatePrivilegeAction } from "@/app/admin/(dashboard)/privileges/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; privilege: PrivilegeListItem } | null;

export function PrivilegesManager({ privileges }: { privileges: PrivilegeListItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

  useEffect(() => {
    if (wantsNew) router.replace("/admin/privileges");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Privilege</h1>
          <p className="text-sm text-ink-500">
            Daftar menu/akses yang tersedia. Assign ke role lewat menu Role.
          </p>
        </div>
        <Button type="button" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Privilege
        </Button>
      </div>

      <PrivilegeTable privileges={privileges} onEdit={(privilege) => setModal({ mode: "edit", privilege })} />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Privilege" : "Tambah Privilege"}
      >
        {modal?.mode === "edit" ? (
          <PrivilegeForm
            key={modal.privilege.id}
            action={updatePrivilegeAction}
            submitLabel="Simpan Perubahan"
            defaultValues={{ id: modal.privilege.id, key: modal.privilege.key, label: modal.privilege.label }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <PrivilegeForm
            key="new"
            action={createPrivilegeAction}
            submitLabel="Simpan Privilege"
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
