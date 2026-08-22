"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { PlatformForm } from "@/components/admin/PlatformForm";
import {
  CrossTenantPlatformTable,
  type CrossTenantPlatformListItem,
} from "@/components/platform/CrossTenantPlatformTable";
import { CrossTenantFilterBar } from "@/components/platform/CrossTenantFilterBar";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/ui/FormField";
import {
  platformCreatePlatformAction,
  platformUpdatePlatformAction,
} from "@/app/platform/(dashboard)/organizations/[id]/platforms/actions";

type ModalState = { mode: "create" } | { mode: "edit"; platform: CrossTenantPlatformListItem } | null;

export function CrossTenantPlatformsManager({
  platforms,
  organizations,
}: {
  platforms: CrossTenantPlatformListItem[];
  organizations: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [modal, setModal] = useState<ModalState>(null);
  const [createOrgId, setCreateOrgId] = useState("");

  function closeModal() {
    setModal(null);
    setCreateOrgId("");
  }

  function handleSuccess() {
    closeModal();
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Platform</h1>
          <p className="text-sm text-ink-500">Kelola marketplace tujuan affiliate dari seluruh tenant.</p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Platform
        </Button>
      </div>

      <CrossTenantFilterBar organizations={organizations} searchPlaceholder="Cari platform..." />

      <CrossTenantPlatformTable platforms={platforms} onEdit={(platform) => setModal({ mode: "edit", platform })} />

      <Modal
        open={modal !== null}
        onClose={closeModal}
        title={modal?.mode === "edit" ? "Edit Platform" : "Tambah Platform"}
      >
        {modal?.mode === "create" && !createOrgId && (
          <FormField label="Pilih Tenant" hint="Platform baru akan dibuat untuk tenant ini.">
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

        {modal?.mode === "edit" && (
          <PlatformForm
            key={modal.platform.id}
            action={platformUpdatePlatformAction.bind(null, modal.platform.organization.id)}
            submitLabel="Simpan Perubahan"
            submitVariant="platform"
            defaultValues={{ id: modal.platform.id, name: modal.platform.name, color: modal.platform.color }}
            onSuccess={handleSuccess}
            onCancel={closeModal}
          />
        )}

        {modal?.mode === "create" && createOrgId && (
          <PlatformForm
            key={createOrgId}
            action={platformCreatePlatformAction.bind(null, createOrgId)}
            submitLabel="Simpan Platform"
            submitVariant="platform"
            onSuccess={handleSuccess}
            onCancel={closeModal}
          />
        )}
      </Modal>
    </div>
  );
}
