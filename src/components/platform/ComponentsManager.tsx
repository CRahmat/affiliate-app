"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { ComponentTable, type ComponentListItem } from "@/components/platform/ComponentTable";
import { ComponentForm } from "@/components/platform/ComponentForm";
import { createComponentAction, updateComponentAction } from "@/app/platform/(dashboard)/components/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type ModalState = { mode: "create" } | { mode: "edit"; component: ComponentListItem } | null;

export function ComponentsManager({ components }: { components: ComponentListItem[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (wantsNew) router.replace("/platform/components");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!query) return components;
    return components.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.slug.toLowerCase().includes(query) ||
        c.category.toLowerCase().includes(query) ||
        (c.description ?? "").toLowerCase().includes(query)
    );
  }, [components, query]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Komponen</h1>
          <p className="text-sm text-ink-500">
            Kelola katalog komponen section (hero, header, footer, dll) yang bisa dipakai saat menyusun tema.
          </p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Komponen
        </Button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, kategori, atau deskripsi..."
          className="pl-9"
        />
      </div>

      <ComponentTable
        components={filtered}
        onEdit={(component) => setModal({ mode: "edit", component })}
        searchActive={query !== ""}
      />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Komponen" : "Tambah Komponen"}
      >
        {modal?.mode === "edit" ? (
          <ComponentForm
            key={modal.component.id}
            action={updateComponentAction}
            submitLabel="Simpan Perubahan"
            defaultValues={{
              id: modal.component.id,
              name: modal.component.name,
              category: modal.component.category,
              placement: modal.component.placement,
              description: modal.component.description ?? "",
              thumbnailUrl: modal.component.thumbnailUrl ?? "",
              status: modal.component.status,
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <ComponentForm
            key="new"
            action={createComponentAction}
            submitLabel="Simpan Komponen"
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
