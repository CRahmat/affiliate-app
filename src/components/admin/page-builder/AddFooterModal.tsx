"use client";

import { ComponentPickerModal, type PickerItem } from "@/components/admin/page-builder/ComponentPickerModal";

/** Popup pemilihan varian Footer — sama seperti popup "Tambah Section", tapi hanya menampilkan
 * komponen berkategori Footer dari katalog Platform > Components. */
export function AddFooterModal({
  open,
  onClose,
  onSelect,
  components,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (variant: string) => void;
  components: { name: string; slug: string }[];
}) {
  const items: PickerItem[] = components.map((c) => ({
    key: c.slug.replace(/^footer-/, ""),
    label: c.name,
    category: "footer",
    previewSlug: c.slug,
  }));

  return (
    <ComponentPickerModal
      open={open}
      onClose={onClose}
      title="Tambah Footer"
      description="Pilih varian footer yang akan dipakai."
      items={items}
      categories={[{ key: "footer", label: "Footer" }]}
      selectLabel="Tambah Footer Ini"
      onSelect={onSelect}
    />
  );
}
