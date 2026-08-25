"use client";

import { useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ComponentPreviewFrame } from "@/components/platform/ComponentPreviewFrame";
import { renderComponentPreview, renderCustomComponentPreview } from "@/lib/componentPreviewRegistry";

export type PickerItem = {
  key: string;
  label: string;
  category: string;
  previewSlug: string;
  /** Diisi hanya untuk komponen hasil upload template — preview-nya di-render dari data baris
   * `Component` langsung (Shadow DOM), bukan lewat switch statis `renderComponentPreview`. */
  custom?: { htmlTemplate: string | null; cssSource: string | null; fieldSchema: unknown };
};

function renderPickerPreview(item: PickerItem) {
  return item.custom ? renderCustomComponentPreview(item.custom) : renderComponentPreview(item.previewSlug);
}

export type PickerCategory = { key: string; label: string };

const PAGE_SIZE = 10;

/** Popup pemilihan komponen generik: grid kartu difilter lewat badge kategori (disembunyikan kalau
 * cuma ada satu kategori — dipakai untuk Header/Footer yang sudah dikunci ke kategorinya sendiri),
 * tiap kartu punya mini preview live, tombol mata untuk preview penuh, dan pagination. Dipakai untuk
 * popup "Tambah Section", "Tambah Header", dan "Tambah Footer". */
export function ComponentPickerModal({
  open,
  onClose,
  title,
  description,
  items,
  categories,
  selectLabel = "Pilih Ini",
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  items: PickerItem[];
  categories: readonly PickerCategory[];
  selectLabel?: string;
  onSelect: (key: string) => void;
}) {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const showCategoryFilter = categories.length > 1;
  const filteredItems =
    !showCategoryFilter || activeCategory === "all"
      ? items
      : items.filter((i) => i.category === activeCategory);

  const pageCount = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pagedItems = filteredItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function selectCategory(category: string) {
    setActiveCategory(category);
    setPage(1);
  }

  function handleClose() {
    setPreviewKey(null);
    setActiveCategory("all");
    setPage(1);
    onClose();
  }

  function handleSelect(key: string) {
    onSelect(key);
    handleClose();
  }

  const previewItem = previewKey ? items.find((i) => i.key === previewKey) : null;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={previewItem ? `Preview — ${previewItem.label}` : title}
      description={previewItem ? undefined : description}
      size="full"
      bodyClassName={previewItem ? "max-h-[85vh] overflow-auto bg-ink-900/2 p-4 sm:p-6" : undefined}
    >
      {previewItem ? (
        <div>
          <div className="mb-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setPreviewKey(null)}
              className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
            >
              <ArrowLeft size={14} /> Kembali ke daftar
            </button>
            <Button type="button" variant="platform" size="sm" onClick={() => handleSelect(previewItem.key)}>
              <Plus size={14} /> {selectLabel}
            </Button>
          </div>
          <ComponentPreviewFrame>{renderPickerPreview(previewItem)}</ComponentPreviewFrame>
        </div>
      ) : (
        <>
          {showCategoryFilter && (
            <div className="flex flex-wrap gap-2">
              <CategoryBadge active={activeCategory === "all"} onClick={() => selectCategory("all")}>
                Semua
              </CategoryBadge>
              {categories.map((c) => (
                <CategoryBadge key={c.key} active={activeCategory === c.key} onClick={() => selectCategory(c.key)}>
                  {c.label}
                </CategoryBadge>
              ))}
            </div>
          )}

          <div className={`grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 ${showCategoryFilter ? "mt-4" : ""}`}>
            {pagedItems.map((item) => (
              <div
                key={item.key}
                role="button"
                tabIndex={0}
                onClick={() => handleSelect(item.key)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelect(item.key);
                  }
                }}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-ink-900/10 bg-white text-left transition hover:border-brand-400 hover:shadow-sm"
              >
                <div className="relative flex h-56 w-full items-center justify-center overflow-hidden bg-ink-900/3">
                  <div
                    className="pointer-events-none absolute left-0 top-0 origin-top-left"
                    style={{ width: "400%", transform: "scale(0.25)" }}
                    aria-hidden
                  >
                    {renderPickerPreview(item)}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewKey(item.key);
                    }}
                    aria-label={`Preview ${item.label}`}
                    className="absolute inset-0 flex items-center justify-center bg-ink-950/0 opacity-0 transition group-hover:bg-ink-950/25 group-hover:opacity-100"
                  >
                    <span className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink-900">
                      <Eye size={14} /> Preview
                    </span>
                  </button>
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-ink-900">{item.label}</p>
                  {showCategoryFilter && (
                    <p className="mt-0.5 text-xs text-ink-500">
                      {categories.find((c) => c.key === item.category)?.label ?? item.category}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {filteredItems.length === 0 && (
              <p className="col-span-full py-6 text-center text-sm text-ink-500">Tidak ada komponen di kategori ini.</p>
            )}
          </div>

          {pageCount > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1 rounded-lg p-1.5 text-sm font-medium text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900 disabled:pointer-events-none disabled:opacity-40"
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-medium text-ink-500">
                Halaman {currentPage} dari {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                disabled={currentPage === pageCount}
                className="flex items-center gap-1 rounded-lg p-1.5 text-sm font-medium text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900 disabled:pointer-events-none disabled:opacity-40"
                aria-label="Halaman berikutnya"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

function CategoryBadge({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
        active ? "bg-brand-600 text-white" : "bg-ink-900/5 text-ink-700 hover:bg-ink-900/10"
      }`}
    >
      {children}
    </button>
  );
}
