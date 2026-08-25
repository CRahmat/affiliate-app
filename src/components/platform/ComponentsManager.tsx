"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search, Upload } from "lucide-react";
import { ComponentTable, type ComponentListItem } from "@/components/platform/ComponentTable";
import { ComponentForm } from "@/components/platform/ComponentForm";
import { createComponentAction, updateComponentAction } from "@/app/platform/(dashboard)/components/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export type ComponentCategoryOption = { id: string; key: string; label: string };

type ModalState = { mode: "create" } | { mode: "edit"; component: ComponentListItem } | null;

export function ComponentsManager({
  components,
  categories: initialCategories,
}: {
  components: ComponentListItem[];
  categories: ComponentCategoryOption[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);
  const [search, setSearch] = useState("");
  const [prevCategories, setPrevCategories] = useState(initialCategories);
  const [categories, setCategories] = useState(initialCategories);
  if (initialCategories !== prevCategories) {
    setPrevCategories(initialCategories);
    setCategories(initialCategories);
  }

  useEffect(() => {
    if (wantsNew) router.replace("/platform/components");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  function handleCategoryCreated(category: ComponentCategoryOption) {
    setCategories((prev) => (prev.some((c) => c.id === category.id) ? prev : [...prev, category]));
  }

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const usedCategoryKeys = useMemo(() => {
    const order: string[] = [];
    for (const c of components) {
      if (!order.includes(c.categoryRef.key)) order.push(c.categoryRef.key);
    }
    return order;
  }, [components]);

  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => {
    return components.filter((c) => {
      if (selectedCategory && c.categoryRef.key !== selectedCategory) return false;
      if (!query) return true;
      return (
        c.name.toLowerCase().includes(query) ||
        c.slug.toLowerCase().includes(query) ||
        c.categoryRef.label.toLowerCase().includes(query) ||
        (c.description ?? "").toLowerCase().includes(query)
      );
    });
  }, [components, query, selectedCategory]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Komponen</h1>
          <p className="text-sm text-ink-500">
            Kelola katalog komponen section (hero, header, footer, dll) yang bisa dipakai saat menyusun tema.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="secondary" href="/platform/components/upload">
            <Upload size={16} /> Upload Template
          </Button>
          <Button type="button" variant="platform" onClick={() => setModal({ mode: "create" })}>
            <Plus size={16} /> Tambah Komponen
          </Button>
        </div>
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

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedCategory(null)}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
            selectedCategory === null
              ? "border-ink-900 bg-ink-900 text-white"
              : "border-ink-900/15 bg-white text-ink-500 hover:border-ink-900/30 hover:text-ink-900"
          }`}
        >
          Semua
        </button>
        {categories
          .filter((c) => usedCategoryKeys.includes(c.key))
          .map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory((prev) => (prev === category.key ? null : category.key))}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                selectedCategory === category.key
                  ? "border-ink-900 bg-ink-900 text-white"
                  : "border-ink-900/15 bg-white text-ink-500 hover:border-ink-900/30 hover:text-ink-900"
              }`}
            >
              {category.label}
            </button>
          ))}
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
            categories={categories}
            onCategoryCreated={handleCategoryCreated}
            defaultValues={{
              id: modal.component.id,
              name: modal.component.name,
              categoryId: modal.component.categoryRef.id,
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
            categories={categories}
            onCategoryCreated={handleCategoryCreated}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>
    </div>
  );
}
