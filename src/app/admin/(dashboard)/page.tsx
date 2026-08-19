import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductTable } from "@/components/admin/ProductTable";

export const metadata = { title: "Kelola Produk — Affiliate App" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      category: true,
      platform: true,
      price: true,
      compareAtPrice: true,
      badge: true,
      imageUrl: true,
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Produk</h1>
          <p className="text-sm text-ink-500">
            Kelola produk yang tampil di katalog. Urutan di sini menentukan urutan tampil.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className="shrink-0 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500"
        >
          + Tambah Produk
        </Link>
      </div>

      <ProductTable products={products} />
    </div>
  );
}
