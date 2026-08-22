"use client";

import { useState } from "react";
import { Plus, Trash2, ChevronUp, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function RepeatableTextList({
  name,
  defaultValues,
  placeholder,
  addLabel,
  type = "text",
  onListChange,
}: {
  name: string;
  defaultValues?: string[];
  placeholder?: string;
  addLabel: string;
  type?: "text" | "url";
  /** Opsional: dipanggil tiap kali daftar berubah — dipakai saat komponen ini dipakai
   * sebagai input terkontrol (mis. di luar <form> biasa, seperti builder blok merek). */
  onListChange?: (items: string[]) => void;
}) {
  const [items, setItems] = useState<string[]>(defaultValues && defaultValues.length > 0 ? defaultValues : [""]);

  function apply(next: string[]) {
    setItems(next);
    onListChange?.(next);
  }

  function update(index: number, value: string) {
    apply(items.map((v, i) => (i === index ? value : v)));
  }

  function remove(index: number) {
    apply(items.filter((_, i) => i !== index));
  }

  function move(index: number, dir: -1 | 1) {
    const next = [...items];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    apply(next);
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((value, index) => (
        <div key={index} className="flex items-center gap-1.5">
          <Input
            name={name}
            type={type}
            value={value}
            placeholder={placeholder}
            onChange={(e) => update(index, e.target.value)}
            className="flex-1"
          />
          <button
            type="button"
            onClick={() => move(index, -1)}
            disabled={index === 0}
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-900/5 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Naikkan"
          >
            <ChevronUp size={14} />
          </button>
          <button
            type="button"
            onClick={() => move(index, 1)}
            disabled={index === items.length - 1}
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-900/5 hover:text-ink-900 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Turunkan"
          >
            <ChevronDown size={14} />
          </button>
          <button
            type="button"
            onClick={() => remove(index)}
            className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
            aria-label="Hapus"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => apply([...items, ""])}>
        <Plus size={12} /> {addLabel}
      </Button>
    </div>
  );
}
