"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { BrandTable, type BrandListItem } from "@/components/admin/BrandTable";
import { BrandForm } from "@/components/admin/BrandForm";
import { createBrandAction, updateBrandAction } from "@/app/admin/(dashboard)/brands/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; brand: BrandListItem } | null;

export function BrandsManager({ brands }: { brands: BrandListItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

  useEffect(() => {
    if (wantsNew) router.replace("/admin/brands");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Merek</h1>
          <p className="text-sm text-ink-500">
            Kelola merek produk dan landing page-nya masing-masing untuk menarik pembeli.
          </p>
        </div>
        <Button type="button" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Merek
        </Button>
      </div>

      <BrandTable brands={brands} onEdit={(brand) => setModal({ mode: "edit", brand })} />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Merek" : "Tambah Merek"}
      >
        {modal?.mode === "edit" ? (
          <BrandForm
            key={modal.brand.id}
            action={updateBrandAction}
            submitLabel="Simpan Perubahan"
            defaultValues={{
              id: modal.brand.id,
              name: modal.brand.name,
              logoUrl: modal.brand.logoUrl,
              themeKey: modal.brand.themeKey,
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <BrandForm
            key="new"
            action={createBrandAction}
            submitLabel="Simpan Merek"
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
