"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { PageTable, type PageListItem } from "@/components/admin/PageTable";
import { PageForm } from "@/components/admin/PageForm";
import {
  createPageAction,
  updatePageAction,
  type PageFormState,
} from "@/app/admin/(dashboard)/pages/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; page: PageListItem } | null;
type PageAction = (prevState: PageFormState, formData: FormData) => Promise<PageFormState>;

export function PagesManager({
  pages,
  themes,
  basePath = "/admin/pages",
  createAction = createPageAction,
  updateAction = updatePageAction,
  reorderAction,
  deleteAction,
  theme = "tenant",
}: {
  pages: PageListItem[];
  themes: { key: string; label: string; accent: string; band: string; bandText: string }[];
  basePath?: string;
  createAction?: PageAction;
  updateAction?: PageAction;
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

      <PageTable
        pages={pages}
        themes={themes}
        onEdit={(page) => setModal({ mode: "edit", page })}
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
          <PageForm
            key={modal.page.id}
            action={updateAction}
            submitLabel="Simpan Perubahan"
            submitVariant={buttonVariant}
            themes={themes}
            defaultValues={{
              id: modal.page.id,
              name: modal.page.name,
              logoUrl: modal.page.logoUrl,
              themeKey: modal.page.themeKey,
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <PageForm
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
