"use client";

import { GripVertical, Trash2, X } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/ui/FormField";
import { blockTypeLabel, BLOCK_VARIANTS, type ThemeBlock, type BlockColorOverride } from "@/lib/pageBlocks";
import { CONTENT_WIDTHS, type ContentWidthKey } from "@/lib/blockLayout";
import {
  FONT_FAMILIES,
  FONT_SIZES,
  FONT_WEIGHTS,
  TEXT_ALIGNS,
  type BlockTypographyStyle,
} from "@/lib/blockTypography";

/** Editor struktur & gaya section untuk platform admin — variant, lebar konten, warna, dan
 * tipografi (per section, bukan per elemen teks). Tanpa field wording; konten diisi admin tenant
 * lewat BlockEditorCard, mengikuti section yang didefinisikan di sini. */
export function ThemeBlockEditorCard({
  block,
  onVariantChange,
  onContentWidthChange,
  onColorOverrideChange,
  onStyleChange,
  onRemove,
  dragHandleProps,
  isDragging,
  variantOptions,
  customComponentName,
}: {
  block: ThemeBlock;
  onVariantChange: (variant: string) => void;
  onContentWidthChange: (contentWidth: ContentWidthKey) => void;
  onColorOverrideChange: (override: BlockColorOverride) => void;
  onStyleChange: (style: BlockTypographyStyle) => void;
  onRemove: () => void;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  isDragging?: boolean;
  /** Override daftar varian dari katalog `Component` (dipakai untuk "footer"/"header", yang
   * varian sebenarnya datang dari tabel Component, bukan daftar statis `BLOCK_VARIANTS`). */
  variantOptions?: { key: string; label: string }[];
  /** Nama komponen custom (hasil upload template), dipakai saat `block.type === "custom"`. */
  customComponentName?: string;
}) {
  if (block.type === "custom") {
    return (
      <div
        className={`rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5 ${
          isDragging ? "z-10 shadow-lg" : ""
        }`}
      >
        <div className="flex items-center gap-2.5 px-4 py-3">
          {dragHandleProps && (
            <button
              type="button"
              {...dragHandleProps}
              className="cursor-grab touch-none rounded p-1.5 text-ink-400 hover:bg-ink-900/5 active:cursor-grabbing"
              aria-label="Seret untuk atur urutan section"
            >
              <GripVertical size={16} />
            </button>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink-900">{customComponentName ?? "Komponen Custom"}</p>
            <p className="text-[11px] text-ink-500">Hasil upload template — kontennya diisi lewat halaman Page.</p>
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
            aria-label="Hapus section"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    );
  }

  const variants = variantOptions ?? BLOCK_VARIANTS[block.type];

  return (
    <div
      className={`rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5 ${
        isDragging ? "z-10 shadow-lg" : ""
      }`}
    >
      <div className="flex items-center gap-2.5 border-b border-ink-900/8 px-4 py-3">
        {dragHandleProps && (
          <button
            type="button"
            {...dragHandleProps}
            className="cursor-grab touch-none rounded p-1.5 text-ink-400 hover:bg-ink-900/5 active:cursor-grabbing"
            aria-label="Seret untuk atur urutan section"
          >
            <GripVertical size={16} />
          </button>
        )}
        <span className="rounded-full bg-canvas-50 px-2.5 py-1 text-xs font-semibold text-ink-700">
          {blockTypeLabel(block.type)}
        </span>
        <div className="flex-1" />
        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
          aria-label="Hapus section"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField label="Varian Tampilan">
            <Select value={block.variant} onChange={(e) => onVariantChange(e.target.value)}>
              {variants.map((v) => (
                <option key={v.key} value={v.key}>
                  {v.label}
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Lebar Konten" hint="Batasi lebar konten section supaya tidak selalu penuh mengikuti halaman.">
            <Select
              value={block.contentWidth ?? "full"}
              onChange={(e) => onContentWidthChange(e.target.value as ContentWidthKey)}
            >
              {CONTENT_WIDTHS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-ink-900/12 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Warna</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <ColorOverrideField
              label="Aksen"
              value={block.colorOverride.accent}
              onChange={(v) => onColorOverrideChange({ ...block.colorOverride, accent: v })}
            />
            <ColorOverrideField
              label="Latar"
              value={block.colorOverride.background}
              onChange={(v) => onColorOverrideChange({ ...block.colorOverride, background: v })}
            />
            <ColorOverrideField
              label="Teks di Latar"
              value={block.colorOverride.text}
              onChange={(v) => onColorOverrideChange({ ...block.colorOverride, text: v })}
            />
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-ink-900/12 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Tipografi</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <FormField label="Font">
              <Select
                value={block.style.fontFamily ?? ""}
                onChange={(e) => onStyleChange({ ...block.style, fontFamily: (e.target.value || null) as BlockTypographyStyle["fontFamily"] })}
              >
                <option value="">Ikuti Tema</option>
                {FONT_FAMILIES.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Ukuran">
              <Select
                value={block.style.fontSize ?? ""}
                onChange={(e) => onStyleChange({ ...block.style, fontSize: (e.target.value || null) as BlockTypographyStyle["fontSize"] })}
              >
                <option value="">Ikuti Tema</option>
                {FONT_SIZES.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Ketebalan">
              <Select
                value={block.style.fontWeight ?? ""}
                onChange={(e) => onStyleChange({ ...block.style, fontWeight: (e.target.value || null) as BlockTypographyStyle["fontWeight"] })}
              >
                <option value="">Ikuti Tema</option>
                {FONT_WEIGHTS.map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Perataan">
              <Select
                value={block.style.textAlign ?? ""}
                onChange={(e) => onStyleChange({ ...block.style, textAlign: (e.target.value || null) as BlockTypographyStyle["textAlign"] })}
              >
                <option value="">Ikuti Tema</option>
                {TEXT_ALIGNS.map((a) => (
                  <option key={a.key} value={a.key}>
                    {a.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        </div>
      </div>
    </div>
  );
}

function ColorOverrideField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <FormField label={`${label} (opsional)`}>
      <div className="flex items-center gap-1.5">
        <input
          type="color"
          value={value ?? "#ffffff"}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-ink-900/15 bg-white p-1"
        />
        <Input
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          placeholder="Ikuti tema"
          className="flex-1"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="shrink-0 rounded-lg p-1.5 text-ink-400 hover:bg-ink-900/5"
            aria-label={`Hapus override ${label.toLowerCase()}`}
          >
            <X size={14} />
          </button>
        )}
      </div>
    </FormField>
  );
}
