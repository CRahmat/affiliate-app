"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { GripVertical, Pencil, LayoutTemplate, Trash2, Image as ImageIcon } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { reorderThemesAction, deleteThemeAction } from "@/app/platform/(dashboard)/themes/actions";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";
import { blockPreviewSlug, type ThemeBlock } from "@/lib/pageBlocks";
import { renderComponentPreview, renderCustomComponentPreview } from "@/lib/componentPreviewRegistry";
import { confirmAction } from "@/lib/confirm";

export type ThemeCustomComponent = { id: string; htmlTemplate: string | null; cssSource: string | null; fieldSchema: unknown };

export type ThemeListItem = {
  id: string;
  key: string;
  label: string;
  mode: "LIGHT" | "DARK";
  accent: string;
  accentSoft: string;
  band: string;
  bandText: string;
  blocks: ThemeBlock[];
};

export function ThemeTable({
  themes,
  customComponents = [],
  onEdit,
  searchActive = false,
}: {
  themes: ThemeListItem[];
  customComponents?: ThemeCustomComponent[];
  onEdit: (theme: ThemeListItem) => void;
  searchActive?: boolean;
}) {
  const [prevThemes, setPrevThemes] = useState(themes);
  const [items, setItems] = useState(themes);
  if (themes !== prevThemes) {
    setPrevThemes(themes);
    setItems(themes);
  }
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const { page, setPage, pageSize, setPageSize, totalItems, totalPages, pageItems } = usePagination(items, 20);
  const canDrag = !searchActive && totalPages <= 1;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((t) => t.id === active.id);
    const newIndex = items.findIndex((t) => t.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    startTransition(() => {
      reorderThemesAction(reordered.map((t) => t.id));
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        {searchActive
          ? "Tidak ada tema yang cocok dengan pencarian."
          : 'Belum ada tema. Klik "Tambah Tema" untuk membuat tema pertama.'}
      </div>
    );
  }

  const cards = pageItems.map((theme) => (
    <ThemeCard key={theme.id} theme={theme} draggable={canDrag} customComponents={customComponents} onEdit={onEdit} />
  ));

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>
          {canDrag
            ? `Seret untuk atur urutan${isPending ? " · menyimpan..." : ""}`
            : `Pilih ukuran halaman "Semua" untuk mengatur urutan tema`}
        </span>
        <span>{items.length} tema</span>
      </div>
      <div className="p-4">
        {canDrag ? (
          <DndContext id="theme-grid" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={pageItems.map((t) => t.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{cards}</div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{cards}</div>
        )}
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        pageSizeOptions={[10, 20, 50, 0]}
        itemLabel="tema"
        accent="platform"
      />
    </div>
  );
}

function ThemeCard({
  theme,
  draggable,
  customComponents,
  onEdit,
}: {
  theme: ThemeListItem;
  draggable: boolean;
  customComponents: ThemeCustomComponent[];
  onEdit: (theme: ThemeListItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: theme.id,
    disabled: !draggable,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex flex-col overflow-hidden rounded-xl border border-ink-900/8 bg-white transition ${
        isDragging ? "relative z-10 shadow-lg" : "hover:border-ink-900/15 hover:shadow-sm"
      }`}
    >
      <div className="relative flex h-32 w-full items-center justify-center overflow-hidden bg-ink-900/3 text-ink-300">
        <div className="pointer-events-none absolute right-2 top-2 z-10 flex flex-wrap justify-end gap-1.5">
          <Badge tone={theme.mode === "DARK" ? "neutral" : "brand"}>{theme.mode === "DARK" ? "Gelap" : "Terang"}</Badge>
        </div>
        {theme.blocks.length > 0 ? (
          <div
            className="pointer-events-none absolute left-0 top-0 origin-top-left"
            style={{ width: "400%", transform: "scale(0.25)" }}
            aria-hidden
          >
            {theme.blocks.map((block) => {
              if (block.type === "custom") {
                const component = customComponents.find((c) => c.id === block.componentId);
                return <div key={block.id}>{component ? renderCustomComponentPreview(component) : null}</div>;
              }
              return (
                <div key={block.id}>{renderComponentPreview(blockPreviewSlug(block.type, block.variant))}</div>
              );
            })}
          </div>
        ) : (
          <ImageIcon size={20} />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-900">{theme.label}</p>
            <p className="truncate text-xs text-ink-500">{theme.key}</p>
          </div>
          {draggable && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              className="shrink-0 cursor-grab touch-none rounded p-1 text-ink-400 hover:bg-ink-900/5 active:cursor-grabbing"
              aria-label="Seret untuk atur urutan"
            >
              <GripVertical size={14} />
            </button>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-ink-900/8 pt-2">
          <Link
            href={`/platform/themes/${theme.id}/builder`}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink-700 transition hover:bg-ink-900/5"
          >
            <LayoutTemplate size={13} /> Kelola Konten
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(theme)}
              className="rounded-lg p-1.5 text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900"
              aria-label={`Edit ${theme.label}`}
            >
              <Pencil size={14} />
            </button>
            <DeleteCardButton id={theme.id} name={theme.label} />
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteCardButton({ id, name }: { id: string; name: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={isPending}
        onClick={async () => {
          const confirmed = await confirmAction({
            title: `Hapus tema "${name}"?`,
            text: "Tindakan ini tidak bisa dibatalkan.",
          });
          if (!confirmed) return;
          setError(null);
          const formData = new FormData();
          formData.set("id", id);
          startTransition(async () => {
            const result = await deleteThemeAction(formData);
            if (result?.error) setError(result.error);
          });
        }}
        className="rounded-lg p-1.5 text-ink-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
        aria-label={`Hapus ${name}`}
      >
        <Trash2 size={14} />
      </button>
      {error && <p className="max-w-35 text-right text-[10px] text-red-600">{error}</p>}
    </div>
  );
}
