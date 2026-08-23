"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { PlatformTable, type PlatformListItem } from "@/components/admin/PlatformTable";
import { PlatformForm } from "@/components/admin/PlatformForm";
import {
  createPlatformAction,
  updatePlatformAction,
  type PlatformFormState,
} from "@/app/admin/(dashboard)/platforms/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; platform: PlatformListItem } | null;
type PlatformAction = (prevState: PlatformFormState, formData: FormData) => Promise<PlatformFormState>;

export function PlatformsManager({
  platforms,
  basePath = "/admin/platforms",
  createAction = createPlatformAction,
  updateAction = updatePlatformAction,
  reorderAction,
  deleteAction,
  theme = "tenant",
}: {
  platforms: PlatformListItem[];
  basePath?: string;
  createAction?: PlatformAction;
  updateAction?: PlatformAction;
  reorderAction?: (orderedIds: string[]) => Promise<void>;
  deleteAction?: (formData: FormData) => Promise<{ error?: string } | void>;
  theme?: "tenant" | "platform";
}) {
  const buttonVariant = theme === "platform" ? "platform" : "primary";
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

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
          <h1 className="text-2xl font-bold text-ink-900">Platform</h1>
          <p className="text-sm text-ink-500">
            Kelola marketplace tujuan link affiliate (Shopee, TikTok Shop, dll).
          </p>
        </div>
        <Button type="button" variant={buttonVariant} className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Platform
        </Button>
      </div>

      <PlatformTable
        platforms={platforms}
        onEdit={(platform) => setModal({ mode: "edit", platform })}
        reorderAction={reorderAction}
        deleteAction={deleteAction}
        theme={theme}
      />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Platform" : "Tambah Platform"}
      >
        {modal?.mode === "edit" ? (
          <PlatformForm
            key={modal.platform.id}
            action={updateAction}
            submitLabel="Simpan Perubahan"
            submitVariant={buttonVariant}
            defaultValues={{ id: modal.platform.id, name: modal.platform.name, color: modal.platform.color }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <PlatformForm
            key="new"
            action={createAction}
            submitLabel="Simpan Platform"
            submitVariant={buttonVariant}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
