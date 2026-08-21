"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { CategoryTable, type CategoryListItem } from "@/components/admin/CategoryTable";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { createCategoryAction, updateCategoryAction } from "@/app/admin/(dashboard)/categories/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; category: CategoryListItem } | null;

export function CategoriesManager({ categories }: { categories: CategoryListItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

  useEffect(() => {
    if (wantsNew) router.replace("/admin/categories");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Kategori</h1>
          <p className="text-sm text-ink-500">
            Kelola kategori produk. Kategori ini muncul sebagai filter di halaman katalog.
          </p>
        </div>
        <Button type="button" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Kategori
        </Button>
      </div>

      <CategoryTable categories={categories} onEdit={(category) => setModal({ mode: "edit", category })} />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Kategori" : "Tambah Kategori"}
      >
        {modal?.mode === "edit" ? (
          <CategoryForm
            key={modal.category.id}
            action={updateCategoryAction}
            submitLabel="Simpan Perubahan"
            defaultValues={{
              id: modal.category.id,
              name: modal.category.name,
              detailTemplate: modal.category.detailTemplate,
              themeKey: modal.category.themeKey,
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <CategoryForm
            key="new"
            action={createCategoryAction}
            submitLabel="Simpan Kategori"
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
