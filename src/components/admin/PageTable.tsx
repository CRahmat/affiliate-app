"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { GripVertical, Pencil, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
import { reorderPagesAction, deletePageAction } from "@/app/admin/(dashboard)/pages/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";

export type PageListItem = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  themeKey: string;
  _count: { products: number };
};

export type PageThemeOption = { key: string; label: string; accent: string };

export function PageTable({
  pages,
  themes,
  onEdit,
  builderBasePath = "/admin/pages",
  reorderAction = reorderPagesAction,
  deleteAction = deletePageAction,
  theme = "tenant",
}: {
  pages: PageListItem[];
  themes: PageThemeOption[];
  onEdit: (page: PageListItem) => void;
  builderBasePath?: string;
  reorderAction?: (orderedIds: string[]) => Promise<void>;
  deleteAction?: (formData: FormData) => Promise<{ error?: string } | void>;
  theme?: "tenant" | "platform";
}) {
  const [prevPages, setPrevPages] = useState(pages);
  const [items, setItems] = useState(pages);
  if (pages !== prevPages) {
    setPrevPages(pages);
    setItems(pages);
  }
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const { page, setPage, pageSize, setPageSize, totalItems, totalPages, pageItems } = usePagination(items, 20);
  const canDrag = totalPages <= 1;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((b) => b.id === active.id);
    const newIndex = items.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    startTransition(() => {
      reorderAction(reordered.map((b) => b.id));
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Belum ada halaman. Klik &quot;Tambah Page&quot; untuk membuat halaman pertama.
      </div>
    );
  }

  const themeByKey = new Map(themes.map((t) => [t.key, t]));
  const fallbackTheme: PageThemeOption = themes[0] ?? { key: "fresh-green", label: "Fresh Green", accent: "#558b2f" };

  const rows = pageItems.map((page) => (
    <SortableRow
      key={page.id}
      page={page}
      theme={themeByKey.get(page.themeKey) ?? fallbackTheme}
      draggable={canDrag}
      onEdit={onEdit}
      builderBasePath={builderBasePath}
      deleteAction={deleteAction}
    />
  ));

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>
          {canDrag
            ? `Seret untuk atur urutan${isPending ? " · menyimpan..." : ""}`
            : `Pilih ukuran halaman "Semua" untuk mengatur urutan page`}
        </span>
        <span>{items.length} page</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
              {canDrag && <th className="w-10 px-3 py-3" />}
              <th className="px-4 py-3 font-semibold">Page</th>
              <th className="px-4 py-3 font-semibold">Tema</th>
              <th className="px-4 py-3 text-right font-semibold">Produk</th>
              <th className="px-4 py-3 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          {canDrag ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
              accessibility={{ container: typeof document !== "undefined" ? document.body : undefined }}
            >
              <SortableContext items={pageItems.map((b) => b.id)} strategy={verticalListSortingStrategy}>
                <tbody className="divide-y divide-ink-900/8">{rows}</tbody>
              </SortableContext>
            </DndContext>
          ) : (
            <tbody className="divide-y divide-ink-900/8">{rows}</tbody>
          )}
        </table>
      </div>
      <Pagination
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        pageSizeOptions={[10, 20, 50, 0]}
        itemLabel="page"
        accent={theme === "platform" ? "platform" : "brand"}
      />
    </div>
  );
}

function SortableRow({
  page,
  theme,
  draggable,
  onEdit,
  builderBasePath,
  deleteAction,
}: {
  page: PageListItem;
  theme: PageThemeOption;
  draggable: boolean;
  onEdit: (page: PageListItem) => void;
  builderBasePath: string;
  deleteAction: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: page.id,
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
        <div className="flex items-center gap-3">
          {page.logoUrl ? (
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-ink-900/5">
              <Image src={page.logoUrl} alt={page.name} fill sizes="36px" className="object-cover" />
            </div>
          ) : (
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
              style={{ backgroundColor: theme.accent }}
            >
              {page.name.charAt(0)}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium text-ink-900">{page.name}</p>
            <p className="text-xs text-ink-500">/{page.slug}</p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3">
        <span className="flex items-center gap-1.5 text-xs text-ink-500">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: theme.accent }} aria-hidden />
          {theme.label}
        </span>
      </td>

      <td className="px-4 py-3 text-right text-ink-600">{page._count.products}</td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Link href={`${builderBasePath}/${page.id}/builder`}>
            <Button type="button" variant="secondary" size="sm">
              <LayoutTemplate size={12} /> Kelola Konten
            </Button>
          </Link>
          <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(page)}>
            <Pencil size={12} /> Edit
          </Button>
          <DeleteEntityButton
            id={page.id}
            name={page.name}
            confirmLabel={`Hapus halaman "{name}"? Tindakan ini tidak bisa dibatalkan.`}
            action={deleteAction}
          />
        </div>
      </td>
    </tr>
  );
}
