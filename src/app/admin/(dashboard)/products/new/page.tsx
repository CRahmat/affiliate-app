import { ProductForm } from "@/components/admin/ProductForm";
import { createProductAction } from "@/app/admin/actions";

export const metadata = { title: "Tambah Produk — Affiliate App" };

export default function NewProductPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-ink-900">Tambah Produk</h1>
      <ProductForm action={createProductAction} submitLabel="Simpan Produk" />
    </div>
  );
}
