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
}: {
  platforms: PlatformListItem[];
  onEdit: (platform: PlatformListItem) => void;
  reorderAction?: (orderedIds: string[]) => Promise<void>;
  deleteAction?: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [prevPlatforms, setPrevPlatforms] = useState(platforms);
  const [items, setItems] = useState(platforms);
  if (platforms !== prevPlatforms) {
    setPrevPlatforms(platforms);
    setItems(platforms);
  }
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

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

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>Seret untuk atur urutan{isPending && " · menyimpan..."}</span>
        <span>{items.length} platform</span>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((p) => p.id)} strategy={verticalListSortingStrategy}>
          <ul className="divide-y divide-ink-900/8">
            {items.map((platform) => (
              <SortableRow key={platform.id} platform={platform} onEdit={onEdit} deleteAction={deleteAction} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableRow({
  platform,
  onEdit,
  deleteAction,
}: {
  platform: PlatformListItem;
  onEdit: (platform: PlatformListItem) => void;
  deleteAction: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: platform.id,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 bg-white px-4 py-3 ${isDragging ? "z-10 shadow-lg" : ""}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-1.5 text-ink-500 hover:bg-ink-900/5 active:cursor-grabbing"
        aria-label="Seret untuk atur urutan"
      >
        <GripVertical size={16} />
      </button>

      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${platformBadgeClass(platform.color)}`}>
        {platform.name}
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-xs text-ink-500">
          /{platform.slug} · {platform._count.productLinks} produk
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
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
    </li>
  );
}
