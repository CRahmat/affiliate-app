"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { ThemeTable, type ThemeListItem, type ThemeCustomComponent } from "@/components/platform/ThemeTable";
import { ThemeForm } from "@/components/platform/ThemeForm";
import { createThemeAction, updateThemeAction } from "@/app/platform/(dashboard)/themes/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const MODE_FILTERS: { key: ThemeListItem["mode"] | null; label: string }[] = [
  { key: null, label: "Semua" },
  { key: "LIGHT", label: "Terang" },
  { key: "DARK", label: "Gelap" },
];

type ModalState = { mode: "create" } | { mode: "edit"; theme: ThemeListItem } | null;

export function ThemesManager({
  themes,
  customComponents = [],
}: {
  themes: ThemeListItem[];
  customComponents?: ThemeCustomComponent[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState<ThemeListItem["mode"] | null>(null);

  useEffect(() => {
    if (wantsNew) router.replace("/platform/themes");
  }, [wantsNew, router]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  const query = search.trim().toLowerCase();
  const filtered = useMemo(() => {
    return themes.filter((theme) => {
      if (modeFilter && theme.mode !== modeFilter) return false;
      if (!query) return true;
      return theme.label.toLowerCase().includes(query) || theme.key.toLowerCase().includes(query);
    });
  }, [themes, query, modeFilter]);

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

      <div className="relative mb-4 max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama atau key tema..."
          className="pl-9"
        />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {MODE_FILTERS.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => setModeFilter(filter.key)}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
              modeFilter === filter.key
                ? "border-ink-900 bg-ink-900 text-white"
                : "border-ink-900/15 bg-white text-ink-500 hover:border-ink-900/30 hover:text-ink-900"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <ThemeTable
        themes={filtered}
        customComponents={customComponents}
        onEdit={(theme) => setModal({ mode: "edit", theme })}
        searchActive={query !== "" || modeFilter !== null}
      />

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
