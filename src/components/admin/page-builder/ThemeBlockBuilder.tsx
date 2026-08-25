"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, Pencil, Plus } from "lucide-react";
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
import { ThemeBlockEditorCard } from "@/components/admin/page-builder/ThemeBlockEditorCard";
import { AddSectionModal, type CustomComponentOption } from "@/components/admin/page-builder/AddSectionModal";
import { AddHeaderModal } from "@/components/admin/page-builder/AddHeaderModal";
import { AddFooterModal } from "@/components/admin/page-builder/AddFooterModal";
import { ComponentPreviewFrame } from "@/components/platform/ComponentPreviewFrame";
import { renderComponentPreview, renderCustomComponentPreview } from "@/lib/componentPreviewRegistry";
import {
  newThemeBlock,
  blockPreviewSlug,
  blockTypeLabel,
  type ThemeBlock,
  type ThemeBlockType,
  type BlockColorOverride,
} from "@/lib/pageBlocks";
import { contentWidthStyle, type ContentWidthKey } from "@/lib/blockLayout";
import type { BlockTypographyStyle } from "@/lib/blockTypography";

function newBlockId(): string {
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

/** Editor struktur tema untuk platform admin: susun section (tambah/hapus/urutkan), pilih varian,
 * warna, dan tipografi tiap section. Tanpa wording — itu diisi admin tenant lewat PageBuilder,
 * mengikuti struktur yang didefinisikan di sini. */
export function ThemeBlockBuilder({
  themeId,
  themeLabel,
  initialBlocks,
  backHref = "/platform/themes",
  backLabel = "Kembali ke Tema",
  heading,
  description = "Susun header, section, varian, warna, dan tipografi untuk tema ini. Admin tenant nanti hanya mengisi wording/gambar mengikuti struktur ini.",
  headerComponents = [],
  footerComponents = [],
  customComponents = [],
  saveAction,
}: {
  themeId: string;
  themeLabel: string;
  initialBlocks: ThemeBlock[];
  backHref?: string;
  backLabel?: string;
  heading?: string;
  description?: string;
  headerComponents?: { name: string; slug: string }[];
  footerComponents?: { name: string; slug: string }[];
  customComponents?: CustomComponentOption[];
  saveAction: (themeId: string, blocksJson: string) => Promise<{ error?: string; success?: boolean }>;
}) {
  const [blocks, setBlocks] = useState<ThemeBlock[]>(initialBlocks);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isHeaderPickerOpen, setIsHeaderPickerOpen] = useState(false);
  const [isFooterPickerOpen, setIsFooterPickerOpen] = useState(false);
  const [mode, setMode] = useState<"edit" | "preview">("edit");
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const headerBlock = blocks.find((b) => b.type === "header");
  const footerBlock = blocks.find((b) => b.type === "footer");
  const middleBlocks = blocks.filter((b) => b.type !== "header" && b.type !== "footer");
  const headerVariantOptions = headerComponents.map((c) => ({ key: c.slug.replace(/^header-/, ""), label: c.name }));
  const footerVariantOptions = footerComponents.map((c) => ({ key: c.slug.replace(/^footer-/, ""), label: c.name }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = middleBlocks.findIndex((b) => b.id === active.id);
    const newIndex = middleBlocks.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(middleBlocks, oldIndex, newIndex);
    setBlocks([...(headerBlock ? [headerBlock] : []), ...reordered, ...(footerBlock ? [footerBlock] : [])]);
  }

  function addBlock(type: ThemeBlockType, variant?: string) {
    const block = newThemeBlock(type, newBlockId());
    setBlocks((prev) => [...prev, variant ? { ...block, variant } : block]);
  }

  function addCustomBlock(componentId: string) {
    setBlocks((prev) => [...prev, newThemeBlock("custom", newBlockId(), componentId)]);
  }

  function updateBlockVariant(id: string, variant: string) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, variant } : b)));
  }

  function updateBlockContentWidth(id: string, contentWidth: ContentWidthKey) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, contentWidth } : b)));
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
        <div className="flex shrink-0 items-center gap-2.5">
          <Button type="button" variant="secondary" onClick={() => setMode((m) => (m === "edit" ? "preview" : "edit"))}>
            {mode === "edit" ? (
              <>
                <Eye size={14} /> Preview
              </>
            ) : (
              <>
                <Pencil size={14} /> Edit
              </>
            )}
          </Button>
          <Button type="button" variant="platform" onClick={handleSave} disabled={isPending}>
            {isPending ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </div>
      </div>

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

      {mode === "preview" ? (
        <ComponentPreviewFrame>
          {blocks.length === 0 && (
            <p className="p-10 text-center text-sm text-ink-500">Tema ini belum punya section.</p>
          )}
          {[...(headerBlock ? [headerBlock] : []), ...middleBlocks, ...(footerBlock ? [footerBlock] : [])].map((block) => {
            if (block.type === "custom") {
              const component = customComponents.find((c) => c.id === block.componentId);
              if (!component) {
                return (
                  <p key={block.id} className="p-6 text-center text-sm text-ink-500">
                    Komponen custom ini sudah tidak ada di katalog.
                  </p>
                );
              }
              return (
                <div key={block.id} style={contentWidthStyle(block.contentWidth)}>
                  {renderCustomComponentPreview(component)}
                </div>
              );
            }

            const slug = blockPreviewSlug(block.type, block.variant);
            const preview = renderComponentPreview(slug);
            return preview ? (
              <div key={block.id} style={contentWidthStyle(block.contentWidth)}>
                {preview}
              </div>
            ) : (
              <p key={block.id} className="p-6 text-center text-sm text-ink-500">
                Belum ada preview untuk {blockTypeLabel(block.type)} varian &quot;{block.variant}&quot;.
              </p>
            );
          })}
        </ComponentPreviewFrame>
      ) : (
        <>
          <div className="mb-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-400">Header</h2>
            {headerBlock ? (
              <ThemeBlockEditorCard
                block={headerBlock}
                onVariantChange={(variant) => updateBlockVariant(headerBlock.id, variant)}
                onContentWidthChange={(contentWidth) => updateBlockContentWidth(headerBlock.id, contentWidth)}
                onColorOverrideChange={(override) => updateBlockColorOverride(headerBlock.id, override)}
                onStyleChange={(style) => updateBlockStyle(headerBlock.id, style)}
                onRemove={() => removeBlock(headerBlock.id)}
                variantOptions={headerVariantOptions}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-6 text-center text-ink-500">
                <p className="mb-3">Belum ada header.</p>
                <Button type="button" variant="secondary" size="sm" onClick={() => setIsHeaderPickerOpen(true)}>
                  <Plus size={14} /> Tambah Header
                </Button>
                <AddHeaderModal
                  open={isHeaderPickerOpen}
                  onClose={() => setIsHeaderPickerOpen(false)}
                  onSelect={(variant) => addBlock("header", variant)}
                  components={headerComponents}
                />
              </div>
            )}
          </div>

          {middleBlocks.length === 0 && (
            <div className="mb-4 rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
              <p className="mb-4">Belum ada section. Tambahkan section pertama untuk mulai menyusun tema.</p>
              <Button type="button" variant="secondary" size="sm" onClick={() => setIsPickerOpen(true)}>
                <Plus size={14} /> Tambah Section
              </Button>
            </div>
          )}

          {middleBlocks.length > 0 && (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={middleBlocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                <div className="flex flex-col gap-4">
                  {middleBlocks.map((block) => (
                    <SortableThemeBlock
                      key={block.id}
                      block={block}
                      onVariantChange={(variant) => updateBlockVariant(block.id, variant)}
                      onContentWidthChange={(contentWidth) => updateBlockContentWidth(block.id, contentWidth)}
                      onColorOverrideChange={(override) => updateBlockColorOverride(block.id, override)}
                      onStyleChange={(style) => updateBlockStyle(block.id, style)}
                      onRemove={() => removeBlock(block.id)}
                      customComponentName={
                        block.type === "custom"
                          ? customComponents.find((c) => c.id === block.componentId)?.name
                          : undefined
                      }
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          {middleBlocks.length > 0 && (
            <div className="mt-4 flex justify-center">
              <Button type="button" variant="secondary" size="sm" onClick={() => setIsPickerOpen(true)}>
                <Plus size={14} /> Tambah Section
              </Button>
            </div>
          )}

          <AddSectionModal
            open={isPickerOpen}
            onClose={() => setIsPickerOpen(false)}
            onSelect={addBlock}
            onSelectCustom={addCustomBlock}
            customComponents={customComponents}
          />

          <div className="mt-8">
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-400">Footer</h2>
            {footerBlock ? (
              <ThemeBlockEditorCard
                block={footerBlock}
                onVariantChange={(variant) => updateBlockVariant(footerBlock.id, variant)}
                onContentWidthChange={(contentWidth) => updateBlockContentWidth(footerBlock.id, contentWidth)}
                onColorOverrideChange={(override) => updateBlockColorOverride(footerBlock.id, override)}
                onStyleChange={(style) => updateBlockStyle(footerBlock.id, style)}
                onRemove={() => removeBlock(footerBlock.id)}
                variantOptions={footerVariantOptions}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-6 text-center text-ink-500">
                <p className="mb-3">Belum ada footer.</p>
                <Button type="button" variant="secondary" size="sm" onClick={() => setIsFooterPickerOpen(true)}>
                  <Plus size={14} /> Tambah Footer
                </Button>
                <AddFooterModal
                  open={isFooterPickerOpen}
                  onClose={() => setIsFooterPickerOpen(false)}
                  onSelect={(variant) => addBlock("footer", variant)}
                  components={footerComponents}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function SortableThemeBlock({
  block,
  onVariantChange,
  onContentWidthChange,
  onColorOverrideChange,
  onStyleChange,
  onRemove,
  customComponentName,
}: {
  block: ThemeBlock;
  onVariantChange: (variant: string) => void;
  onContentWidthChange: (contentWidth: ContentWidthKey) => void;
  onColorOverrideChange: (override: BlockColorOverride) => void;
  onStyleChange: (style: BlockTypographyStyle) => void;
  onRemove: () => void;
  customComponentName?: string;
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
        onContentWidthChange={onContentWidthChange}
        onColorOverrideChange={onColorOverrideChange}
        onStyleChange={onStyleChange}
        onRemove={onRemove}
        dragHandleProps={{ ...attributes, ...listeners }}
        isDragging={isDragging}
        customComponentName={customComponentName}
      />
    </div>
  );
}
