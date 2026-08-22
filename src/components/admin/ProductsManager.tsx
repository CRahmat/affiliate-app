"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { ProductTable, type ProductListItem } from "@/components/admin/ProductTable";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductSearchBox } from "@/components/admin/ProductSearchBox";
import { ProductReviewsModal } from "@/components/admin/ProductReviewsModal";
import { createProductAction, updateProductAction } from "@/app/admin/(dashboard)/products/actions";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

type ModalState = { mode: "create" } | { mode: "edit"; product: ProductListItem } | null;

export function ProductsManager({
  products,
  categories,
  platforms,
  brands,
  search,
}: {
  products: ProductListItem[];
  categories: { id: string; name: string; brandId: string }[];
  platforms: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  search?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsNew = searchParams.get("new");
  const [modal, setModal] = useState<ModalState>(wantsNew ? { mode: "create" } : null);
  const [reviewsProduct, setReviewsProduct] = useState<ProductListItem | null>(null);

  useEffect(() => {
    if (wantsNew) {
      router.replace(search ? `/admin/products?search=${encodeURIComponent(search)}` : "/admin/products");
    }
  }, [wantsNew, router, search]);

  function handleSuccess() {
    setModal(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Produk</h1>
          <p className="text-sm text-ink-500">
            Kelola produk yang tampil di katalog. Urutan di sini menentukan urutan tampil.
          </p>
        </div>
        <Button type="button" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Produk
        </Button>
      </div>

      <div className="mb-4">
        <ProductSearchBox defaultValue={search} />
      </div>

      {search && (
        <p className="mb-4 text-sm text-ink-500">
          Menampilkan {products.length} hasil untuk &quot;{search}&quot; ·{" "}
          <Link href="/admin/products" className="font-medium text-brand-600 hover:underline">
            Hapus filter
          </Link>
        </p>
      )}

      <ProductTable
        products={products}
        draggable={!search}
        onEdit={(product) => setModal({ mode: "edit", product })}
        onReviews={(product) => setReviewsProduct(product)}
      />

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? "Edit Produk" : "Tambah Produk"}
        size="lg"
      >
        {modal?.mode === "edit" ? (
          <ProductForm
            key={modal.product.id}
            action={updateProductAction}
            submitLabel="Simpan Perubahan"
            categories={categories}
            platforms={platforms}
            brands={brands}
            defaultValues={{
              id: modal.product.id,
              name: modal.product.name,
              categoryName: modal.product.category.name,
              brandId: modal.product.brandId,
              price: modal.product.price,
              compareAtPrice: modal.product.compareAtPrice,
              badge: modal.product.badge,
              imageUrl: modal.product.imageUrl,
              description: modal.product.description,
              images: modal.product.images,
              highlights: modal.product.highlights,
              specifications: modal.product.specifications,
              platformLinks: modal.product.platformLinks.map((pl) => ({
                platformId: pl.platformId,
                affiliateUrl: pl.affiliateUrl,
              })),
            }}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        ) : (
          <ProductForm
            key="new"
            action={createProductAction}
            submitLabel="Simpan Produk"
            categories={categories}
            platforms={platforms}
            brands={brands}
            onSuccess={handleSuccess}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      <ProductReviewsModal
        open={reviewsProduct !== null}
        onClose={() => setReviewsProduct(null)}
        productId={reviewsProduct?.id ?? null}
        productName={reviewsProduct?.name ?? ""}
        reviews={reviewsProduct?.reviews ?? []}
      />
    </div>
  );
}
