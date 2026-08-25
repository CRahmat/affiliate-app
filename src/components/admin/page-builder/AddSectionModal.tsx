"use client";

import { ComponentPickerModal, type PickerItem, type PickerCategory } from "@/components/admin/page-builder/ComponentPickerModal";
import { PICKABLE_BLOCK_TYPES, SECTION_CATEGORIES, blockPreviewSlug, type PageBlockType } from "@/lib/pageBlocks";

export type CustomComponentOption = {
  id: string;
  name: string;
  categoryKey: string;
  categoryLabel: string;
  htmlTemplate: string | null;
  cssSource: string | null;
  fieldSchema: unknown;
};

/** Section selalu ditambahkan dengan varian "default" — diganti nanti dari card. */
const BUILTIN_ITEMS: PickerItem[] = PICKABLE_BLOCK_TYPES.map((t) => ({
  key: t.type,
  label: t.label,
  category: t.category,
  previewSlug: blockPreviewSlug(t.type, "default"),
}));

/** Popup pemilihan komponen untuk "Tambah Section" di tengah struktur tema — menggabungkan tipe
 * block bawaan (hardcoded) dengan komponen "custom" hasil upload template dari katalog
 * `Component` (placement FLEXIBLE, sourceType CUSTOM). */
export function AddSectionModal({
  open,
  onClose,
  onSelect,
  onSelectCustom,
  customComponents = [],
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (type: PageBlockType) => void;
  onSelectCustom: (componentId: string) => void;
  customComponents?: CustomComponentOption[];
}) {
  const customItems: PickerItem[] = customComponents.map((c) => ({
    key: `custom:${c.id}`,
    label: c.name,
    category: c.categoryKey,
    previewSlug: `custom:${c.id}`,
    custom: { htmlTemplate: c.htmlTemplate, cssSource: c.cssSource, fieldSchema: c.fieldSchema },
  }));

  const items = [...BUILTIN_ITEMS, ...customItems];

  const customCategories: PickerCategory[] = [];
  for (const c of customComponents) {
    if (!customCategories.some((cat) => cat.key === c.categoryKey)) {
      customCategories.push({ key: c.categoryKey, label: c.categoryLabel });
    }
  }
  const categories = [...SECTION_CATEGORIES, ...customCategories];

  return (
    <ComponentPickerModal
      open={open}
      onClose={onClose}
      title="Tambah Section"
      description="Pilih komponen yang akan ditambahkan ke struktur tema ini."
      items={items}
      categories={categories}
      selectLabel="Tambah Section Ini"
      onSelect={(key) => {
        if (key.startsWith("custom:")) {
          onSelectCustom(key.slice("custom:".length));
        } else {
          onSelect(key as PageBlockType);
        }
      }}
    />
  );
}
