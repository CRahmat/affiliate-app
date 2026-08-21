"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type Row = { label: string; value: string };

export function SpecificationsField({ defaultValues }: { defaultValues?: Row[] }) {
  const [rows, setRows] = useState<Row[]>(
    defaultValues && defaultValues.length > 0 ? defaultValues : [{ label: "", value: "" }]
  );

  function update(index: number, key: keyof Row, val: string) {
    setRows((prev) => prev.map((row, i) => (i === index ? { ...row, [key]: val } : row)));
  }

  function remove(index: number) {
    setRows((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-2">
      {rows.map((row, index) => (
        <div key={index} className="flex items-center gap-1.5">
          <Input
            name="specLabels"
            value={row.label}
            placeholder="mis. Bahan"
            onChange={(e) => update(index, "label", e.target.value)}
            className="w-2/5"
          />
          <Input
            name="specValues"
            value={row.value}
            placeholder="mis. Katun 100%"
            onChange={(e) => update(index, "value", e.target.value)}
            className="flex-1"
          />
          <button
            type="button"
            onClick={() => remove(index)}
            className="shrink-0 rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
            aria-label="Hapus"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="self-start"
        onClick={() => setRows((prev) => [...prev, { label: "", value: "" }])}
      >
        <Plus size={12} /> Tambah Spesifikasi
      </Button>
    </div>
  );
}
