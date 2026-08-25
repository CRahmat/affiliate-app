"use client";

import { ComponentPickerModal, type PickerItem } from "@/components/admin/page-builder/ComponentPickerModal";

/** Popup pemilihan varian Header — sama seperti popup "Tambah Section", tapi hanya menampilkan
 * komponen berkategori Header dari katalog Platform > Components. */
export function AddHeaderModal({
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
    key: c.slug.replace(/^header-/, ""),
    label: c.name,
    category: "header",
    previewSlug: c.slug,
  }));

  return (
    <ComponentPickerModal
      open={open}
      onClose={onClose}
      title="Tambah Header"
      description="Pilih varian header yang akan dipakai."
      items={items}
      categories={[{ key: "header", label: "Header" }]}
      selectLabel="Tambah Header Ini"
      onSelect={onSelect}
    />
  );
}
