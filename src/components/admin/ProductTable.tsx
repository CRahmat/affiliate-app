"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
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
import type { Platform } from "@prisma/client";
import { reorderProductsAction } from "@/app/admin/actions";
import { formatPrice, platformLabel } from "@/lib/format";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export type ProductListItem = {
  id: string;
  name: string;
  category: string;
  platform: Platform;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  imageUrl: string;
};

export function ProductTable({ products }: { products: ProductListItem[] }) {
  const [items, setItems] = useState(products);
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  useEffect(() => {
    setItems(products);
  }, [products]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((p) => p.id === active.id);
    const newIndex = items.findIndex((p) => p.id === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    startTransition(() => {
      reorderProductsAction(reordered.map((p) => p.id));
    });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-cream-50 p-10 text-center text-ink-500">
        Belum ada produk. Klik &quot;Tambah Produk&quot; untuk mulai mengisi katalog.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50">
      <div className="flex items-center justify-between border-b border-ink-900/10 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-500">
        <span>Seret ⠿ untuk atur urutan tampil di katalog{isPending && " · menyimpan..."}</span>
        <span>{items.length} produk</span>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={items.map((p) => p.id)} strategy={verticalListSortingStrategy}>
          <ul className="divide-y divide-ink-900/10">
            {items.map((product) => (
              <SortableRow key={product.id} product={product} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableRow({ product }: { product: ProductListItem }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: product.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 bg-cream-50 px-4 py-3 ${isDragging ? "z-10 shadow-lg" : ""}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-1.5 text-lg text-ink-500 hover:bg-ink-900/5 active:cursor-grabbing"
        aria-label="Seret untuk atur urutan"
      >
        ⠿
      </button>

      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
        <Image src={product.imageUrl} alt={product.name} fill sizes="48px" className="object-cover" />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-ink-900">{product.name}</p>
        <p className="text-xs text-ink-500">
          {product.category} · {platformLabel(product.platform)}
          {product.badge && ` · ${product.badge}`}
        </p>
      </div>

      <div className="hidden text-right sm:block">
        <p className="font-semibold text-ink-900">{formatPrice(product.price)}</p>
        {product.compareAtPrice && (
          <p className="text-xs text-ink-500 line-through">
            {formatPrice(product.compareAtPrice)}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={`/admin/products/${product.id}/edit`}
          className="rounded-lg border border-ink-900/10 px-2.5 py-1.5 text-xs font-medium text-ink-700 transition hover:bg-ink-900/5"
        >
          Edit
        </Link>
        <DeleteProductButton id={product.id} name={product.name} />
      </div>
    </li>
  );
}
