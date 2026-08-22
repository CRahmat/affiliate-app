"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, ExternalLink } from "lucide-react";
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
import { BlockEditorCard } from "@/components/admin/brand-builder/BlockEditorCard";
import type { PickableProduct } from "@/components/admin/brand-builder/ProductPicker";
import { saveBrandBlocksAction } from "@/app/admin/(dashboard)/pages/actions";
import { BLOCK_TYPES, emptyBlockData, type BrandBlock, type BrandBlockType } from "@/lib/brandBlocks";

function newBlockId(): string {
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function BrandBuilder({
  brandId,
  brandName,
  brandSlug,
  initialBlocks,
  products,
  backHref = "/admin/pages",
  saveAction = saveBrandBlocksAction,
  theme = "tenant",
}: {
  brandId: string;
  brandName: string;
  brandSlug: string;
  initialBlocks: BrandBlock[];
  products: PickableProduct[];
  backHref?: string;
  saveAction?: (brandId: string, blocksJson: string) => Promise<{ error?: string; success?: boolean }>;
  theme?: "tenant" | "platform";
}) {
  const buttonVariant = theme === "platform" ? "platform" : "primary";
  const successClass = theme === "platform" ? "bg-indigo-50 text-indigo-700" : "bg-brand-50 text-brand-700";
  const [blocks, setBlocks] = useState<BrandBlock[]>(initialBlocks);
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
    setBlocks((prev) => [...prev, { id: newBlockId(), type: addType, data: emptyBlockData(addType) } as BrandBlock]);
  }

  function updateBlockData(id: string, data: BrandBlock["data"]) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? ({ ...b, data } as BrandBlock) : b)));
  }

  function removeBlock(id: string) {
    setBlocks((prev) => prev.filter((b) => b.id !== id));
  }

  function handleSave() {
    setMessage(null);
    startTransition(async () => {
      const result = await saveAction(brandId, JSON.stringify(blocks));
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
            <ArrowLeft size={14} /> Kembali ke Page
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-ink-900">Landing Page — {brandName}</h1>
          <p className="text-sm text-ink-500">Susun, urutkan, dan isi konten halaman ini.</p>
        </div>
        <div className="flex shrink-0 items-center gap-2.5">
          <Link
            href={`/merk/${brandSlug}`}
            target="_blank"
            className="flex items-center gap-1.5 rounded-xl border border-ink-900/10 px-3 py-2 text-sm font-medium text-ink-600 hover:bg-ink-900/5"
          >
            <ExternalLink size={14} /> Lihat Page
          </Link>
          <Button type="button" variant={buttonVariant} onClick={handleSave} disabled={isPending}>
            {isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </div>

      {message && (
        <p
          className={`mb-4 rounded-lg px-3 py-2 text-sm ${
            message.type === "success" ? successClass : "bg-red-50 text-red-600"
          }`}
          role={message.type === "error" ? "alert" : "status"}
        >
          {message.text}
        </p>
      )}

      {blocks.length === 0 && (
        <div className="mb-4 rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
          Belum ada blok. Tambahkan blok pertama untuk mulai menyusun landing page.
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-4">
            {blocks.map((block) => (
              <SortableBlock
                key={block.id}
                block={block}
                products={products}
                onChange={(data) => updateBlockData(block.id, data)}
                onRemove={() => removeBlock(block.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="mt-6 flex flex-wrap items-center gap-2.5 rounded-2xl border border-dashed border-ink-900/15 bg-white p-4">
        <Select
          value={addType}
          onChange={(e) => setAddType(e.target.value as BrandBlockType)}
          className="w-56"
        >
          {BLOCK_TYPES.map((t) => (
            <option key={t.type} value={t.type}>
              {t.label}
            </option>
          ))}
        </Select>
        <Button type="button" variant="secondary" size="sm" onClick={addBlock}>
          <Plus size={14} /> Tambah Blok
        </Button>
      </div>
    </div>
  );
}

function SortableBlock({
  block,
  products,
  onChange,
  onRemove,
}: {
  block: BrandBlock;
  products: PickableProduct[];
  onChange: (data: BrandBlock["data"]) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: block.id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style}>
      <BlockEditorCard
        block={block}
        onChange={onChange}
        onRemove={onRemove}
        products={products}
        dragHandleProps={{ ...attributes, ...listeners }}
        isDragging={isDragging}
      />
    </div>
  );
}
