"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { BrandTable, type BrandListItem } from "@/components/admin/BrandTable";
import { BrandForm } from "@/components/admin/BrandForm";
import {
  createBrandAction,
  updateBrandAction,
  type BrandFormState,
} from "@/app/admin/(dashboard)/pages/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; brand: BrandListItem } | null;
type BrandAction = (prevState: BrandFormState, formData: FormData) => Promise<BrandFormState>;

export function BrandsManager({
  brands,
  themes,
  basePath = "/admin/pages",
  createAction = createBrandAction,
  updateAction = updateBrandAction,
  reorderAction,
  deleteAction,
  theme = "tenant",
}: {
  brands: BrandListItem[];
  themes: { key: string; label: string; accent: string; band: string; bandText: string }[];
  basePath?: string;
  createAction?: BrandAction;
  updateAction?: BrandAction;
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
          <h1 className="text-2xl font-bold text-ink-900">Page</h1>
          <p className="text-sm text-ink-500">
            Kelola halaman produk dan landing page-nya masing-masing untuk menarik pembeli.
          </p>
        </div>
        <Button type="button" variant={buttonVariant} className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Page
        </Button>
      </div>

      <BrandTable
        brands={brands}
        themes={themes}
        onEdit={(brand) => setModal({ mode: "edit", brand })}
        builderBasePath={basePath}
        reorderAction={reorderAction}
        deleteAction={deleteAction}
        theme={theme}
      />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Page" : "Tambah Page"}
      >
        {modal?.mode === "edit" ? (
          <BrandForm
            key={modal.brand.id}
            action={updateAction}
            submitLabel="Simpan Perubahan"
            submitVariant={buttonVariant}
            themes={themes}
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
            action={createAction}
            submitLabel="Simpan Page"
            submitVariant={buttonVariant}
            themes={themes}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
