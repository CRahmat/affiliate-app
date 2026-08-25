"use client";

import { useState, useTransition } from "react";
import { GripVertical, Pencil } from "lucide-react";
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
import { reorderPlatformsAction, deletePlatformAction } from "@/app/admin/(dashboard)/platforms/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { platformBadgeClass } from "@/lib/platformColors";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";

export type PlatformListItem = {
  id: string;
  name: string;
  slug: string;
  color: string;
  _count: { productLinks: number };
};

export function PlatformTable({
  platforms,
  onEdit,
  reorderAction = reorderPlatformsAction,
  deleteAction = deletePlatformAction,
  theme = "tenant",
}: {
  platforms: PlatformListItem[];
  onEdit: (platform: PlatformListItem) => void;
  reorderAction?: (orderedIds: string[]) => Promise<void>;
  deleteAction?: (formData: FormData) => Promise<{ error?: string } | void>;
  theme?: "tenant" | "platform";
}) {
  const [prevPlatforms, setPrevPlatforms] = useState(platforms);
  const [items, setItems] = useState(platforms);
  if (platforms !== prevPlatforms) {
    setPrevPlatforms(platforms);
    setItems(platforms);
  }
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const { page, setPage, pageSize, setPageSize, totalItems, totalPages, pageItems } = usePagination(items, 20);
  const canDrag = totalPages <= 1;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((p) => p.id === active.id);
    const newIndex = items.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    startTransition(() => {
      reorderAction(reordered.map((p) => p.id));
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Belum ada platform. Klik &quot;Tambah Platform&quot; untuk membuat marketplace pertama.
      </div>
    );
  }

  const rows = pageItems.map((platform) => (
    <SortableRow key={platform.id} platform={platform} draggable={canDrag} onEdit={onEdit} deleteAction={deleteAction} />
  ));

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>
          {canDrag
            ? `Seret untuk atur urutan${isPending ? " · menyimpan..." : ""}`
            : `Pilih ukuran halaman "Semua" untuk mengatur urutan platform`}
        </span>
        <span>{items.length} platform</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
              {canDrag && <th className="w-10 px-3 py-3" />}
              <th className="px-4 py-3 font-semibold">Platform</th>
              <th className="px-4 py-3 font-semibold">Slug</th>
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
              <SortableContext items={pageItems.map((p) => p.id)} strategy={verticalListSortingStrategy}>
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
        itemLabel="platform"
        accent={theme === "platform" ? "platform" : "brand"}
      />
    </div>
  );
}

function SortableRow({
  platform,
  draggable,
  onEdit,
  deleteAction,
}: {
  platform: PlatformListItem;
  draggable: boolean;
  onEdit: (platform: PlatformListItem) => void;
  deleteAction: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: platform.id,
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
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${platformBadgeClass(platform.color)}`}>
          {platform.name}
        </span>
      </td>

      <td className="px-4 py-3 text-ink-500">/{platform.slug}</td>

      <td className="px-4 py-3 text-right text-ink-600">{platform._count.productLinks}</td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(platform)}>
            <Pencil size={12} /> Edit
          </Button>
          <DeleteEntityButton
            id={platform.id}
            name={platform.name}
            confirmLabel={`Hapus platform "{name}"? Tindakan ini tidak bisa dibatalkan.`}
            action={deleteAction}
          />
        </div>
      </td>
    </tr>
  );
}
