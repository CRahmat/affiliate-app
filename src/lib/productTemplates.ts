export const PRODUCT_TEMPLATES = [
  {
    key: "standard",
    label: "Standar",
    description: "Galeri di kiri, info beli di kanan, deskripsi & spesifikasi di bawah. Cocok untuk kategori umum.",
  },
  {
    key: "visual",
    label: "Visual (Fashion / Lifestyle)",
    description: "Galeri besar mendominasi, highlight tampil lebih awal. Cocok untuk produk yang dijual dari tampilan.",
  },
  {
    key: "spec",
    label: "Spesifikasi (Elektronik)",
    description: "Tabel spesifikasi ditonjolkan di atas, cocok untuk produk teknis yang butuh detail lengkap.",
  },
] as const;

export type ProductTemplateKey = (typeof PRODUCT_TEMPLATES)[number]["key"];

export const DEFAULT_TEMPLATE_KEY: ProductTemplateKey = "standard";

export function isProductTemplateKey(value: string): value is ProductTemplateKey {
  return PRODUCT_TEMPLATES.some((t) => t.key === value);
}
