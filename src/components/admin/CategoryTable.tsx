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
import { reorderCategoriesAction, deleteCategoryAction } from "@/app/admin/(dashboard)/categories/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { PRODUCT_TEMPLATES } from "@/lib/productTemplates";
import { getCategoryTheme } from "@/lib/categoryThemes";

export type CategoryListItem = {
  id: string;
  name: string;
  slug: string;
  detailTemplate: string;
  themeKey: string;
  _count: { products: number };
};

function templateLabel(key: string): string {
  return PRODUCT_TEMPLATES.find((t) => t.key === key)?.label ?? key;
}

export function CategoryTable({
  categories,
  onEdit,
}: {
  categories: CategoryListItem[];
  onEdit: (category: CategoryListItem) => void;
}) {
  const [prevCategories, setPrevCategories] = useState(categories);
  const [items, setItems] = useState(categories);
  if (categories !== prevCategories) {
    setPrevCategories(categories);
    setItems(categories);
  }
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((c) => c.id === active.id);
    const newIndex = items.findIndex((c) => c.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    startTransition(() => {
      reorderCategoriesAction(reordered.map((c) => c.id));
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Belum ada kategori. Klik &quot;Tambah Kategori&quot; untuk membuat kategori pertama.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>Seret untuk atur urutan filter di katalog{isPending && " · menyimpan..."}</span>
        <span>{items.length} kategori</span>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          <ul className="divide-y divide-ink-900/8">
            {items.map((category) => (
              <SortableRow key={category.id} category={category} onEdit={onEdit} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableRow({
  category,
  onEdit,
}: {
  category: CategoryListItem;
  onEdit: (category: CategoryListItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: category.id,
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

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink-900">{category.name}</p>
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
          /{category.slug} · {category._count.products} produk · Template: {templateLabel(category.detailTemplate)}
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: getCategoryTheme(category.themeKey).accent }}
            aria-hidden
          />
          {getCategoryTheme(category.themeKey).label}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(category)}>
          <Pencil size={12} /> Edit
        </Button>
        <DeleteEntityButton
          id={category.id}
          name={category.name}
          confirmLabel={`Hapus kategori "{name}"? Tindakan ini tidak bisa dibatalkan.`}
          action={deleteCategoryAction}
        />
      </div>
    </li>
  );
}
