"use client";

import { useState, useTransition } from "react";
import { GripVertical, Pencil, Image as ImageIcon, Eye, ChevronDown, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ComponentPreviewFrame } from "@/components/platform/ComponentPreviewFrame";
import { renderComponentPreview, renderCustomComponentPreview } from "@/lib/componentPreviewRegistry";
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
import { reorderComponentsAction, deleteComponentAction } from "@/app/platform/(dashboard)/components/actions";
import { confirmAction } from "@/lib/confirm";

export type ComponentListItem = {
  id: string;
  name: string;
  slug: string;
  categoryRef: { id: string; key: string; label: string };
  placement: "FLEXIBLE" | "HEADER" | "FOOTER";
  description: string | null;
  thumbnailUrl: string | null;
  status: "ACTIVE" | "INACTIVE";
  /** Diisi hanya untuk komponen hasil upload template (`sourceType: "CUSTOM"`) — preview-nya
   * di-render dari data baris ini langsung (Shadow DOM), bukan lewat switch statis
   * `renderComponentPreview`. */
  custom?: { htmlTemplate: string | null; cssSource: string | null; fieldSchema: unknown };
};

function componentPreview(component: ComponentListItem) {
  return component.custom ? renderCustomComponentPreview(component.custom) : renderComponentPreview(component.slug);
}

const PAGE_SIZE = 8;

const placementLabel: Record<ComponentListItem["placement"], string> = {
  FLEXIBLE: "Bebas",
  HEADER: "Header",
  FOOTER: "Footer",
};

function groupByCategory(
  items: ComponentListItem[]
): { categoryKey: string; categoryLabel: string; items: ComponentListItem[] }[] {
  const order: string[] = [];
  const labels = new Map<string, string>();
  const map = new Map<string, ComponentListItem[]>();
  for (const item of items) {
    const key = item.categoryRef.key;
    if (!map.has(key)) {
      map.set(key, []);
      labels.set(key, item.categoryRef.label);
      order.push(key);
    }
    map.get(key)!.push(item);
  }
  return order.map((categoryKey) => ({ categoryKey, categoryLabel: labels.get(categoryKey)!, items: map.get(categoryKey)! }));
}

export function ComponentTable({
  components,
  onEdit,
  searchActive = false,
}: {
  components: ComponentListItem[];
  onEdit: (component: ComponentListItem) => void;
  searchActive?: boolean;
}) {
  const [prevComponents, setPrevComponents] = useState(components);
  const [items, setItems] = useState(components);
  const [page, setPage] = useState<Record<string, number>>({});
  if (components !== prevComponents) {
    setPrevComponents(components);
    setItems(components);
    setPage({});
  }
  const [isPending, startTransition] = useTransition();
  const [previewItem, setPreviewItem] = useState<ComponentListItem | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const canDrag = !searchActive;

  function toggleGroup(category: string) {
    setCollapsed((prev) => ({ ...prev, [category]: !prev[category] }));
  }

  function handleDragEndInCategory(category: string) {
    return (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const indices = items
        .map((item, index) => (item.categoryRef.key === category ? index : -1))
        .filter((index) => index >= 0);
      const subItems = indices.map((index) => items[index]);
      const oldIndex = subItems.findIndex((item) => item.id === active.id);
      const newIndex = subItems.findIndex((item) => item.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;

      const reorderedSub = arrayMove(subItems, oldIndex, newIndex);
      const next = [...items];
      indices.forEach((index, k) => {
        next[index] = reorderedSub[k];
      });
      setItems(next);

      startTransition(() => {
        reorderComponentsAction(next.map((c) => c.id));
      });
    };
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        {searchActive
          ? "Tidak ada komponen yang cocok dengan pencarian."
          : 'Belum ada komponen. Klik "Tambah Komponen" untuk membuat komponen pertama.'}
      </div>
    );
  }

  const groups = groupByCategory(items);

  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => {
        const isCollapsed = collapsed[group.categoryKey] ?? false;
        const totalPages = Math.max(1, Math.ceil(group.items.length / PAGE_SIZE));
        const currentPage = Math.min(page[group.categoryKey] ?? 1, totalPages);
        const pageItems = group.items.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        const cards = pageItems.map((component) => (
          <ComponentCard
            key={component.id}
            component={component}
            draggable={canDrag}
            onEdit={onEdit}
            onPreview={setPreviewItem}
          />
        ));

        function goToPage(next: number) {
          setPage((prev) => ({ ...prev, [group.categoryKey]: Math.min(Math.max(1, next), totalPages) }));
        }

        return (
          <div
            key={group.categoryKey}
            className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5"
          >
            <button
              type="button"
              onClick={() => toggleGroup(group.categoryKey)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-ink-900/2"
            >
              <span className="flex items-center gap-2.5">
                <ChevronDown
                  size={16}
                  className={`text-ink-400 transition-transform ${isCollapsed ? "-rotate-90" : ""}`}
                />
                <span className="text-sm font-bold text-ink-900">{group.categoryLabel}</span>
                <Badge tone="neutral">{group.items.length}</Badge>
              </span>
              {canDrag && !isCollapsed && (
                <span className="text-xs text-ink-400">
                  Seret untuk atur urutan{isPending ? " · menyimpan..." : ""}
                </span>
              )}
            </button>

            {!isCollapsed && (
              <div className="border-t border-ink-900/8 p-4">
                {canDrag ? (
                  <DndContext
                    id={`component-group-${group.categoryKey}`}
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEndInCategory(group.categoryKey)}
                  >
                    <SortableContext items={pageItems.map((c) => c.id)} strategy={rectSortingStrategy}>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{cards}</div>
                    </SortableContext>
                  </DndContext>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{cards}</div>
                )}

                {totalPages > 1 && (
                  <div className="mt-4 flex items-center justify-center gap-3 border-t border-ink-900/8 pt-3">
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage - 1)}
                      disabled={currentPage <= 1}
                      className="rounded-lg p-1.5 text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900 disabled:opacity-30 disabled:hover:bg-transparent"
                      aria-label="Halaman sebelumnya"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="text-xs text-ink-500">
                      Halaman {currentPage} dari {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => goToPage(currentPage + 1)}
                      disabled={currentPage >= totalPages}
                      className="rounded-lg p-1.5 text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900 disabled:opacity-30 disabled:hover:bg-transparent"
                      aria-label="Halaman berikutnya"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      <Modal
        open={previewItem !== null}
        onClose={() => setPreviewItem(null)}
        title={previewItem ? `Preview — ${previewItem.name}` : "Preview"}
        description={previewItem?.description ?? undefined}
        size="full"
        bodyClassName="max-h-[85vh] overflow-auto bg-ink-900/2 p-4 sm:p-6"
      >
        {previewItem &&
          (componentPreview(previewItem) ? (
            <ComponentPreviewFrame>{componentPreview(previewItem)}</ComponentPreviewFrame>
          ) : (
            <p className="p-6 text-center text-sm text-ink-500">Belum ada preview untuk komponen ini.</p>
          ))}
      </Modal>
    </div>
  );
}

function ComponentCard({
  component,
  draggable,
  onEdit,
  onPreview,
}: {
  component: ComponentListItem;
  draggable: boolean;
  onEdit: (component: ComponentListItem) => void;
  onPreview: (component: ComponentListItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: component.id,
    disabled: !draggable,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const previewable = componentPreview(component) !== null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex flex-col overflow-hidden rounded-xl border border-ink-900/8 bg-white transition ${
        isDragging ? "relative z-10 shadow-lg" : "hover:border-ink-900/15 hover:shadow-sm"
      }`}
    >
      <div
        role={previewable ? "button" : undefined}
        tabIndex={previewable ? 0 : undefined}
        onClick={() => previewable && onPreview(component)}
        onKeyDown={(e) => {
          if (previewable && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onPreview(component);
          }
        }}
        className={`relative flex h-32 w-full items-center justify-center overflow-hidden bg-ink-900/3 text-ink-300 ${
          previewable ? "cursor-pointer" : ""
        }`}
        aria-label={previewable ? `Preview ${component.name}` : undefined}
      >
        <div className="pointer-events-none absolute right-2 top-2 z-10 flex flex-wrap justify-end gap-1.5">
          <Badge tone={component.placement === "FLEXIBLE" ? "neutral" : "brand"}>
            {placementLabel[component.placement]}
          </Badge>
          <Badge tone={component.status === "ACTIVE" ? "brand" : "red"}>
            {component.status === "ACTIVE" ? "Aktif" : "Nonaktif"}
          </Badge>
        </div>
        {component.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={component.thumbnailUrl} alt={component.name} className="h-full w-full object-cover" />
        ) : previewable ? (
          <>
            <div
              className="pointer-events-none absolute left-0 top-0 origin-top-left"
              style={{ width: "400%", transform: "scale(0.25)" }}
              aria-hidden
            >
              {componentPreview(component)}
            </div>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink-950/0 opacity-0 transition group-hover:bg-ink-950/25 group-hover:opacity-100">
              <Eye size={18} className="text-white" />
            </div>
          </>
        ) : (
          <ImageIcon size={20} />
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink-900">{component.name}</p>
            <p className="truncate text-xs text-ink-500">{component.slug}</p>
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

        <div className="mt-auto flex items-center justify-end gap-1 border-t border-ink-900/8 pt-2">
          <button
            type="button"
            onClick={() => onEdit(component)}
            className="rounded-lg p-1.5 text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900"
            aria-label={`Edit ${component.name}`}
          >
            <Pencil size={14} />
          </button>
          <DeleteCardButton id={component.id} name={component.name} />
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
            title: `Hapus komponen "${name}"?`,
            text: "Komponen ini akan disembunyikan dari katalog dan tidak bisa dipakai lagi di section baru.",
          });
          if (!confirmed) return;
          setError(null);
          const formData = new FormData();
          formData.set("id", id);
          startTransition(async () => {
            const result = await deleteComponentAction(formData);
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
