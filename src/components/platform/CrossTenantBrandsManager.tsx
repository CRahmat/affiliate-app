"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { BrandForm } from "@/components/admin/BrandForm";
import {
  CrossTenantBrandTable,
  type CrossTenantBrandListItem,
} from "@/components/platform/CrossTenantBrandTable";
import { CrossTenantFilterBar } from "@/components/platform/CrossTenantFilterBar";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/ui/FormField";
import {
  platformCreateBrandAction,
  platformUpdateBrandAction,
} from "@/app/platform/(dashboard)/organizations/[id]/pages/actions";

type ModalState = { mode: "create" } | { mode: "edit"; brand: CrossTenantBrandListItem } | null;

export function CrossTenantBrandsManager({
  brands,
  organizations,
  themes,
}: {
  brands: CrossTenantBrandListItem[];
  organizations: { id: string; name: string }[];
  themes: { key: string; label: string; accent: string }[];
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
          <h1 className="text-2xl font-bold text-ink-900">Page</h1>
          <p className="text-sm text-ink-500">Kelola halaman & landing page-nya dari seluruh tenant.</p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Page
        </Button>
      </div>

      <CrossTenantFilterBar organizations={organizations} searchPlaceholder="Cari page..." />

      <CrossTenantBrandTable brands={brands} themes={themes} onEdit={(brand) => setModal({ mode: "edit", brand })} />

      <Modal open={modal !== null} onClose={closeModal} title={modal?.mode === "edit" ? "Edit Page" : "Tambah Page"}>
        {modal?.mode === "create" && !createOrgId && (
          <FormField label="Pilih Tenant" hint="Halaman baru akan dibuat untuk tenant ini.">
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
          <BrandForm
            key={modal.brand.id}
            action={platformUpdateBrandAction.bind(null, modal.brand.organization.id)}
            submitLabel="Simpan Perubahan"
            submitVariant="platform"
            themes={themes}
            defaultValues={{
              id: modal.brand.id,
              name: modal.brand.name,
              logoUrl: modal.brand.logoUrl,
              themeKey: modal.brand.themeKey,
            }}
            onSuccess={handleSuccess}
            onCancel={closeModal}
          />
        )}

        {modal?.mode === "create" && createOrgId && (
          <BrandForm
            key={createOrgId}
            action={platformCreateBrandAction.bind(null, createOrgId)}
            submitLabel="Simpan Page"
            submitVariant="platform"
            themes={themes}
            onSuccess={handleSuccess}
            onCancel={closeModal}
          />
        )}
      </Modal>
    </div>
  );
}
