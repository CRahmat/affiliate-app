"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type Row = { platformId: string; affiliateUrl: string };

export function PlatformLinksField({
  platforms,
  defaultValues,
}: {
  platforms: { id: string; name: string }[];
  defaultValues?: Row[];
}) {
  const [rows, setRows] = useState<Row[]>(
    defaultValues && defaultValues.length > 0 ? defaultValues : [{ platformId: "", affiliateUrl: "" }]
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
          <Select
            name="platformIds"
            value={row.platformId}
            onChange={(e) => update(index, "platformId", e.target.value)}
            className="w-40 shrink-0"
          >
            <option value="" disabled>
              Pilih platform
            </option>
            {platforms.map((platform) => (
              <option key={platform.id} value={platform.id}>
                {platform.name}
              </option>
            ))}
          </Select>
          <Input
            name="affiliateUrls"
            type="url"
            value={row.affiliateUrl}
            placeholder="https://shopee.co.id/... atau https://shop.tiktok.com/..."
            onChange={(e) => update(index, "affiliateUrl", e.target.value)}
            className="flex-1"
          />
          <button
            type="button"
            onClick={() => remove(index)}
            className="shrink-0 rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
            aria-label="Hapus platform"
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
        disabled={rows.length >= 6}
        onClick={() => setRows((prev) => [...prev, { platformId: "", affiliateUrl: "" }])}
      >
        <Plus size={12} /> Tambah Platform
      </Button>
    </div>
  );
}
