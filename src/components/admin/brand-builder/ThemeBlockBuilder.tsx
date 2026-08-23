"use client";

import { useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ThemeBlockEditorCard } from "@/components/admin/brand-builder/ThemeBlockEditorCard";
import { BLOCK_TYPES, newThemeBlock, type ThemeBlock, type BrandBlockType, type BlockColorOverride } from "@/lib/brandBlocks";
import type { BlockTypographyStyle } from "@/lib/blockTypography";

function newBlockId(): string {
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Editor struktur tema untuk platform admin: susun section (tambah/hapus/urutkan), pilih varian,
 * warna, dan tipografi tiap section. Tanpa wording — itu diisi admin tenant lewat BrandBuilder,
 * mengikuti struktur yang didefinisikan di sini. */
export function ThemeBlockBuilder({
  themeId,
  themeLabel,
  initialBlocks,
  backHref = "/platform/themes",
  backLabel = "Kembali ke Tema",
  heading,
  description = "Susun section, varian, warna, dan tipografi untuk tema ini. Admin tenant nanti hanya mengisi wording/gambar mengikuti struktur ini.",
  headerSlot,
  saveAction,
}: {
  themeId: string;
  themeLabel: string;
  initialBlocks: ThemeBlock[];
  backHref?: string;
  backLabel?: string;
  heading?: string;
  description?: string;
  headerSlot?: ReactNode;
  saveAction: (themeId: string, blocksJson: string) => Promise<{ error?: string; success?: boolean }>;
}) {
  const [blocks, setBlocks] = useState<ThemeBlock[]>(initialBlocks);
  const [addType, setAddType] = useState<BrandBlockType>(BLOCK_TYPES[0].type);
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = blocks.findIndex((b) => b.id === active.id);
    const newIndex = blocks.findIndex((b) => b.id === over.id);
    setBlocks(arrayMove(blocks, oldIndex, newIndex));
  }

  function addBlock() {
    setBlocks((prev) => [...prev, newThemeBlock(addType, newBlockId())]);
  }

  function updateBlockVariant(id: string, variant: string) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, variant } : b)));
  }

  function updateBlockColorOverride(id: string, colorOverride: BlockColorOverride) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, colorOverride } : b)));
  }

  function updateBlockStyle(id: string, style: BlockTypographyStyle) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, style } : b)));
  }

  function removeBlock(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }

  function handleSave() {
    setMessage(null);
    startTransition(async () => {
      const result = await saveAction(themeId, JSON.stringify(blocks));
      if (result.error) {
        setMessage({ type: "error", text: result.error });
      } else {
        setMessage({ type: "success", text: "Perubahan tersimpan." });
      }
    });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={backHref}
            className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
          >
            <ArrowLeft size={14} /> {backLabel}
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-ink-900">{heading ?? `Struktur Tema — ${themeLabel}`}</h1>
          <p className="text-sm text-ink-500">{description}</p>
        </div>
        <Button type="button" variant="platform" onClick={handleSave} disabled={isPending}>
          {isPending ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </div>

      {headerSlot}

      {message && (
        <p
          className={`mb-4 rounded-lg px-3 py-2 text-sm ${
            message.type === "success" ? "bg-indigo-50 text-indigo-700" : "bg-red-50 text-red-600"
          }`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      )}

      {blocks.length === 0 && (
        <div className="mb-4 rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
          Belum ada section. Tambahkan section pertama untuk mulai menyusun tema.
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-4">
            {blocks.map((block) => (
              <SortableThemeBlock
                key={block.id}
                block={block}
                onVariantChange={(variant) => updateBlockVariant(block.id, variant)}
                onColorOverrideChange={(override) => updateBlockColorOverride(block.id, override)}
                onStyleChange={(style) => updateBlockStyle(block.id, style)}
                onRemove={() => removeBlock(block.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="mt-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-dashed border-ink-900/15 bg-white p-4">
        <Select value={addType} onChange={(e) => setAddType(e.target.value as BrandBlockType)} className="w-56">
          {BLOCK_TYPES.map((t) => (
            <option key={t.type} value={t.type}>
              {t.label}
            </option>
          ))}
        </Select>
        <Button type="button" variant="secondary" size="sm" onClick={addBlock}>
          <Plus size={14} /> Tambah Section
        </Button>
      </div>
    </div>
  );
}

function SortableThemeBlock({
  block,
  onVariantChange,
  onColorOverrideChange,
  onStyleChange,
  onRemove,
}: {
  block: ThemeBlock;
  onVariantChange: (variant: string) => void;
  onColorOverrideChange: (override: BlockColorOverride) => void;
  onStyleChange: (style: BlockTypographyStyle) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style}>
      <ThemeBlockEditorCard
        block={block}
        onVariantChange={onVariantChange}
        onColorOverrideChange={onColorOverrideChange}
        onStyleChange={onStyleChange}
        onRemove={onRemove}
        dragHandleProps={{ ...attributes, ...listeners }}
        isDragging={isDragging}
      />
    </div>
  );
}
