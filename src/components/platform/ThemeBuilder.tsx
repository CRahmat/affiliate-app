"use client";

import { useState } from "react";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { ThemeBlockBuilder } from "@/components/admin/brand-builder/ThemeBlockBuilder";
import { renderHeaderVariant } from "@/components/catalog/headers";
import { HEADER_VARIANTS } from "@/lib/headerVariants";
import { saveThemeContentAction } from "@/app/platform/(dashboard)/themes/actions";
import type { ThemeBlock } from "@/lib/brandBlocks";

export function ThemeBuilder({
  themeId,
  themeLabel,
  accent,
  initialHeaderVariant,
  initialBlocks,
}: {
  themeId: string;
  themeLabel: string;
  themeKey: string;
  mode: "LIGHT" | "DARK";
  accent: string;
  accentSoft: string;
  band: string;
  bandText: string;
  initialHeaderVariant: string;
  initialBlocks: ThemeBlock[];
}) {
  const [headerVariant, setHeaderVariant] = useState(initialHeaderVariant);

  const headerSlot = (
    <div className="mb-6 rounded-2xl border border-ink-900/8 bg-white p-6">
      <h2 className="mb-1 text-lg font-bold text-ink-900">Header</h2>
      <p className="mb-4 text-sm text-ink-500">
        Pilih komponen header yang dipakai tema ini. Tersimpan bersama section di bawah saat klik &quot;Simpan
        Perubahan&quot;.
      </p>
      <div className="max-w-xs">
        <FormField label="Komponen Header">
          <Select value={headerVariant} onChange={(e) => setHeaderVariant(e.target.value)}>
            {HEADER_VARIANTS.map((h) => (
              <option key={h.key} value={h.key}>
                {h.label}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
      <div className="mt-4 overflow-hidden rounded-xl border border-ink-900/10">
        {renderHeaderVariant(headerVariant, { siteName: themeLabel, accent })}
      </div>
    </div>
  );

  return (
    <ThemeBlockBuilder
      themeId={themeId}
      themeLabel={themeLabel}
      initialBlocks={initialBlocks}
      headerSlot={headerSlot}
      saveAction={(id, blocksJson) => saveThemeContentAction(id, headerVariant, blocksJson)}
    />
  );
}
