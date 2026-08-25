"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { OrganizationTable } from "@/components/platform/OrganizationTable";
import { OrganizationForm } from "@/components/platform/OrganizationForm";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export function OrganizationsManager() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function handleSuccess() {
    setOpen(false);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Organisasi</h1>
          <p className="text-sm text-ink-500">Kelola semua organisasi yang memakai platform ini.</p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setOpen(true)}>
          <Plus size={16} /> Tambah Organisasi
        </Button>
      </div>

      <OrganizationTable />

      <Modal open={open} onClose={() => setOpen(false)} title="Tambah Organisasi">
        <OrganizationForm onSuccess={handleSuccess} onCancel={() => setOpen(false)} />
      </Modal>
    </div>
  );
}
