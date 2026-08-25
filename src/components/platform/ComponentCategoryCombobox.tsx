"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { createComponentCategoryAction } from "@/app/platform/(dashboard)/components/categories/actions";

export type ComponentCategoryOption = { id: string; key: string; label: string };

const NEW_OPTION_VALUE = "__new__";

/** Dropdown kategori komponen (master data `ComponentCategory`) dengan opsi "Tambah kategori
 * baru" inline — dipakai di form komponen dan di alur review upload template. */
export function ComponentCategoryCombobox({
  name,
  categories,
  value,
  onChange,
  onCategoryCreated,
  disabled,
}: {
  name?: string;
  categories: ComponentCategoryOption[];
  value: string;
  onChange: (categoryId: string) => void;
  onCategoryCreated: (category: ComponentCategoryOption) => void;
  disabled?: boolean;
}) {
  const [creating, setCreating] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSelectChange(next: string) {
    if (next === NEW_OPTION_VALUE) {
      setCreating(true);
      setError(null);
      return;
    }
    onChange(next);
  }

  function handleCreate() {
    const label = newLabel.trim();
    if (!label) {
      setError("Nama kategori wajib diisi.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await createComponentCategoryAction(label);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      onCategoryCreated(result.category);
      onChange(result.category.id);
      setCreating(false);
      setNewLabel("");
    });
  }

  if (creating) {
    return (
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <Input
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Nama kategori baru, mis. Promo"
            autoFocus
            disabled={isPending}
          />
          <button
            type="button"
            onClick={handleCreate}
            disabled={isPending}
            className="shrink-0 rounded-lg bg-ink-900 px-3 py-2.5 text-xs font-medium text-white transition hover:bg-ink-800 disabled:opacity-60"
          >
            {isPending ? "..." : "Buat"}
          </button>
          <button
            type="button"
            onClick={() => {
              setCreating(false);
              setNewLabel("");
              setError(null);
            }}
            disabled={isPending}
            className="shrink-0 rounded-lg p-2 text-ink-400 transition hover:bg-ink-900/5 hover:text-ink-900"
            aria-label="Batal tambah kategori"
          >
            <X size={14} />
          </button>
        </div>
        {error && <p className="text-[11px] text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      {name && <input type="hidden" name={name} value={value} />}
      <Select value={value} onChange={(e) => handleSelectChange(e.target.value)} disabled={disabled}>
        <option value="" disabled>
          Pilih kategori...
        </option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
        <option value={NEW_OPTION_VALUE}>+ Tambah kategori baru...</option>
      </Select>
      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
