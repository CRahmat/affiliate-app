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
import { reorderBrandsAction, deleteBrandAction } from "@/app/admin/(dashboard)/pages/actions";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { getCategoryTheme } from "@/lib/categoryThemes";

export type BrandListItem = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  themeKey: string;
  _count: { products: number };
};

export function BrandTable({
  brands,
  onEdit,
  builderBasePath = "/admin/pages",
  reorderAction = reorderBrandsAction,
  deleteAction = deleteBrandAction,
}: {
  brands: BrandListItem[];
  onEdit: (brand: BrandListItem) => void;
  builderBasePath?: string;
  reorderAction?: (orderedIds: string[]) => Promise<void>;
  deleteAction?: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [prevBrands, setPrevBrands] = useState(brands);
  const [items, setItems] = useState(brands);
  if (brands !== prevBrands) {
    setPrevBrands(brands);
    setItems(brands);
  }
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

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

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>Seret untuk atur urutan{isPending && " · menyimpan..."}</span>
        <span>{items.length} page</span>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <ul className="divide-y divide-ink-900/8">
            {items.map((brand) => (
              <SortableRow
                key={brand.id}
                brand={brand}
                onEdit={onEdit}
                builderBasePath={builderBasePath}
                deleteAction={deleteAction}
              />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableRow({
  brand,
  onEdit,
  builderBasePath,
  deleteAction,
}: {
  brand: BrandListItem;
  onEdit: (brand: BrandListItem) => void;
  builderBasePath: string;
  deleteAction: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: brand.id,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const theme = getCategoryTheme(brand.themeKey);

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

      {brand.logoUrl ? (
        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-ink-900/5">
          <Image src={brand.logoUrl} alt={brand.name} fill sizes="36px" className="object-cover" />
        </div>
      ) : (
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
          style={{ backgroundColor: theme.accent }}
        >
          {brand.name.charAt(0)}
        </span>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink-900">{brand.name}</p>
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
          /{brand.slug} · {brand._count.products} produk
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: theme.accent }} aria-hidden />
          {theme.label}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link href={`${builderBasePath}/${brand.id}/builder`}>
          <Button type="button" variant="secondary" size="sm">
            <LayoutTemplate size={12} /> Kelola Konten
          </Button>
        </Link>
        <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(brand)}>
          <Pencil size={12} /> Edit
        </Button>
        <DeleteEntityButton
          id={brand.id}
          name={brand.name}
          confirmLabel={`Hapus halaman "{name}"? Tindakan ini tidak bisa dibatalkan.`}
          action={deleteAction}
        />
      </div>
    </li>
  );
}
