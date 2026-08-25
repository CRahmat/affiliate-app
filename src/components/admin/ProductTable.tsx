"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { GripVertical, Pencil, MessageSquareText } from "lucide-react";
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
import { reorderProductsAction } from "@/app/admin/(dashboard)/products/actions";
import { formatPrice } from "@/lib/format";
import { platformBadgeClass } from "@/lib/platformColors";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { Pagination } from "@/components/ui/Pagination";
import { usePagination } from "@/hooks/usePagination";

export type ProductListItem = {
  id: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  imageUrl: string;
  categoryId: string;
  pageId: string;
  description: string | null;
  highlights: string[];
  specifications: { label: string; value: string }[];
  images: string[];
  category: { name: string };
  platformLinks: {
    platformId: string;
    affiliateUrl: string;
    platform: { name: string; color: string };
  }[];
  reviews: {
    id: string;
    reviewerName: string;
    rating: number;
    comment: string;
    reviewedAt: Date | string;
  }[];
};

export function ProductTable({
  products,
  draggable = true,
  onEdit,
  onReviews,
  reorderAction = reorderProductsAction,
  deleteAction,
  theme = "tenant",
}: {
  products: ProductListItem[];
  draggable?: boolean;
  onEdit: (product: ProductListItem) => void;
  onReviews: (product: ProductListItem) => void;
  reorderAction?: (orderedIds: string[]) => Promise<void>;
  deleteAction?: (formData: FormData) => Promise<void>;
  theme?: "tenant" | "platform";
}) {
  const [prevProducts, setPrevProducts] = useState(products);
  const [items, setItems] = useState(products);
  if (products !== prevProducts) {
    setPrevProducts(products);
    setItems(products);
  }
  const [isPending, startTransition] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const { page, setPage, pageSize, setPageSize, totalItems, totalPages, pageItems } = usePagination(items, 20);
  const canDrag = draggable && totalPages <= 1;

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
        Belum ada produk. Klik &quot;Tambah Produk&quot; untuk mulai mengisi katalog.
      </div>
    );
  }

  const rows = pageItems.map((product) => (
    <SortableRow
      key={product.id}
      product={product}
      draggable={canDrag}
      onEdit={onEdit}
      onReviews={onReviews}
      deleteAction={deleteAction}
    />
  ));

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>
          {draggable
            ? canDrag
              ? `Seret untuk atur urutan tampil di katalog${isPending ? " · menyimpan..." : ""}`
              : `Pilih ukuran halaman "Semua" untuk mengatur urutan produk`
            : "Daftar produk"}
        </span>
        <span>{items.length} produk</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
              {canDrag && <th className="w-10 px-3 py-3" />}
              <th className="px-4 py-3 font-semibold">Produk</th>
              <th className="px-4 py-3 text-right font-semibold">Harga</th>
              <th className="px-4 py-3 text-right font-semibold">Review</th>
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
        itemLabel="produk"
        accent={theme === "platform" ? "platform" : "brand"}
      />
    </div>
  );
}

function SortableRow({
  product,
  draggable,
  onEdit,
  onReviews,
  deleteAction,
}: {
  product: ProductListItem;
  draggable: boolean;
  onEdit: (product: ProductListItem) => void;
  onReviews: (product: ProductListItem) => void;
  deleteAction?: (formData: FormData) => Promise<void>;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: product.id,
    disabled: !draggable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className={`bg-white ${isDragging ? "relative z-10 shadow-lg" : ""}`}
    >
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
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
            <Image src={product.imageUrl} alt={product.name} fill sizes="44px" className="object-cover" />
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-ink-900">{product.name}</p>
            <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
              {product.category.name}
              {product.platformLinks.map((pl) => (
                <span
                  key={pl.platformId}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${platformBadgeClass(pl.platform.color)}`}
                >
                  {pl.platform.name}
                </span>
              ))}
              {product.badge && <span>· {product.badge}</span>}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3 text-right">
        <p className="font-semibold text-ink-900">{formatPrice(product.price)}</p>
        {product.compareAtPrice && (
          <p className="text-xs text-ink-500 line-through">{formatPrice(product.compareAtPrice)}</p>
        )}
      </td>

      <td className="px-4 py-3 text-right text-ink-600">{product.reviews.length}</td>

      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => onReviews(product)}>
            <MessageSquareText size={12} /> Review
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(product)}>
            <Pencil size={12} /> Edit
          </Button>
          <DeleteProductButton id={product.id} name={product.name} action={deleteAction} />
        </div>
      </td>
    </tr>
  );
}
