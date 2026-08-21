"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { PlatformTable, type PlatformListItem } from "@/components/admin/PlatformTable";
import { PlatformForm } from "@/components/admin/PlatformForm";
import { createPlatformAction, updatePlatformAction } from "@/app/admin/(dashboard)/platforms/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; platform: PlatformListItem } | null;

export function PlatformsManager({ platforms }: { platforms: PlatformListItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

  useEffect(() => {
    if (wantsNew) router.replace("/admin/platforms");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Platform</h1>
          <p className="text-sm text-ink-500">
            Kelola marketplace tujuan link affiliate (Shopee, TikTok Shop, dll).
          </p>
        </div>
        <Button type="button" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Platform
        </Button>
      </div>

      <PlatformTable platforms={platforms} onEdit={(platform) => setModal({ mode: "edit", platform })} />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Platform" : "Tambah Platform"}
      >
        {modal?.mode === "edit" ? (
          <PlatformForm
            key={modal.platform.id}
            action={updatePlatformAction}
            submitLabel="Simpan Perubahan"
            defaultValues={{ id: modal.platform.id, name: modal.platform.name, color: modal.platform.color }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <PlatformForm
            key="new"
            action={createPlatformAction}
            submitLabel="Simpan Platform"
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
