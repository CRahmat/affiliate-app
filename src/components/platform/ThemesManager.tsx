"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { ThemeTable, type ThemeListItem } from "@/components/platform/ThemeTable";
import { ThemeForm } from "@/components/platform/ThemeForm";
import { createThemeAction, updateThemeAction } from "@/app/platform/(dashboard)/themes/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; theme: ThemeListItem } | null;

export function ThemesManager({ themes }: { themes: ThemeListItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);

  useEffect(() => {
    if (wantsNew) router.replace("/platform/themes");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Tema</h1>
          <p className="text-sm text-ink-500">
            Kelola tema tampilan yang nantinya bisa dipilih admin tenant untuk page dan kategori mereka.
          </p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Tema
        </Button>
      </div>

      <ThemeTable themes={themes} onEdit={(theme) => setModal({ mode: "edit", theme })} />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Tema" : "Tambah Tema"}
      >
        {modal?.mode === "edit" ? (
          <ThemeForm
            key={modal.theme.id}
            action={updateThemeAction}
            submitLabel="Simpan Perubahan"
            defaultValues={{
              id: modal.theme.id,
              label: modal.theme.label,
              mode: modal.theme.mode,
              accent: modal.theme.accent,
              accentSoft: modal.theme.accentSoft,
              band: modal.theme.band,
              bandText: modal.theme.bandText,
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <ThemeForm
            key="new"
            action={createThemeAction}
            submitLabel="Simpan Tema"
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
