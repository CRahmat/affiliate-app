"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { GripVertical, Pencil, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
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
import { reorderThemesAction, deleteThemeAction } from "@/app/platform/(dashboard)/themes/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";

export type ThemeListItem = {
  id: string;
  key: string;
  label: string;
  mode: "LIGHT" | "DARK";
  accent: string;
  accentSoft: string;
  band: string;
  bandText: string;
};

export function ThemeTable({
  themes,
  onEdit,
}: {
  themes: ThemeListItem[];
  onEdit: (theme: ThemeListItem) => void;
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
  const canDrag = totalPages <= 1;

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
        Belum ada tema. Klik &quot;Tambah Tema&quot; untuk membuat tema pertama.
      </div>
    );
  }

  const rows = pageItems.map((theme) => (
    <SortableRow key={theme.id} theme={theme} draggable={canDrag} onEdit={onEdit} />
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
      <div className="overflow-x-auto">
        {canDrag ? (
          <DndContext id="theme-table" sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <th className="w-10 px-3 py-3" />
                  <th className="px-4 py-3 font-semibold">Preview</th>
                  <th className="px-4 py-3 font-semibold">Tema</th>
                  <th className="px-4 py-3 font-semibold">Mode</th>
                  <th className="px-4 py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <SortableContext items={pageItems.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                <tbody className="divide-y divide-ink-900/8">{rows}</tbody>
              </SortableContext>
            </table>
          </DndContext>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                <th className="px-4 py-3 font-semibold">Preview</th>
                <th className="px-4 py-3 font-semibold">Tema</th>
                <th className="px-4 py-3 font-semibold">Mode</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-900/8">{rows}</tbody>
          </table>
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

function SortableRow({
  theme,
  draggable,
  onEdit,
}: {
  theme: ThemeListItem;
  draggable: boolean;
  onEdit: (theme: ThemeListItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: theme.id,
    disabled: !draggable,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <tr ref={setNodeRef} style={style} className={`bg-white ${isDragging ? "relative z-10 shadow-lg" : ""}`}>
      {draggable && (
        <td className="px-3 py-3">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab touch-none rounded p-1.5 text-ink-500 hover:bg-ink-900/5 active:cursor-grabbing"
            aria-label="Seret untuk atur urutan"
          >
            <GripVertical size={16} />
          </button>
        </td>
      )}

      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div
            className="flex h-10 w-16 shrink-0 items-center justify-center rounded-lg border border-ink-900/10"
            style={{ backgroundColor: theme.band }}
          >
            <span className="text-xs font-bold" style={{ color: theme.bandText }}>
              Aa
            </span>
          </div>
          <span
            className="h-6 w-6 shrink-0 rounded-full border border-ink-900/10"
            style={{ backgroundColor: theme.accent }}
            aria-hidden
          />
        </div>
      </td>

      <td className="px-4 py-3">
        <p className="font-medium text-ink-900">{theme.label}</p>
        <p className="text-xs text-ink-500">{theme.key}</p>
      </td>

      <td className="px-4 py-3">
        <Badge tone={theme.mode === "DARK" ? "neutral" : "brand"}>
          {theme.mode === "DARK" ? "Gelap" : "Terang"}
        </Badge>
      </td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Link href={`/platform/themes/${theme.id}/builder`}>
            <Button type="button" variant="secondary" size="sm">
              <LayoutTemplate size={12} /> Kelola Konten
            </Button>
          </Link>
          <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(theme)}>
            <Pencil size={12} /> Edit
          </Button>
          <DeleteEntityButton
            id={theme.id}
            name={theme.label}
            confirmLabel={`Hapus tema "{name}"? Tindakan ini tidak bisa dibatalkan.`}
            action={deleteThemeAction}
          />
        </div>
      </td>
    </tr>
  );
}
