"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductReviewsModal } from "@/components/admin/ProductReviewsModal";
import {
  CrossTenantProductTable,
  type CrossTenantProductListItem,
} from "@/components/platform/CrossTenantProductTable";
import { CrossTenantFilterBar } from "@/components/platform/CrossTenantFilterBar";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { FormField } from "@/components/ui/FormField";
import {
  platformCreateProductAction,
  platformUpdateProductAction,
} from "@/app/platform/(dashboard)/organizations/[id]/products/actions";
import { getProductFormOptionsAction, type ProductFormOptions } from "@/app/platform/(dashboard)/products/actions";

type ModalState = { mode: "create" } | { mode: "edit"; product: CrossTenantProductListItem } | null;

export function CrossTenantProductsManager({
  products,
  organizations,
}: {
  products: CrossTenantProductListItem[];
  organizations: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [modal, setModal] = useState<ModalState>(null);
  const [reviewsProduct, setReviewsProduct] = useState<CrossTenantProductListItem | null>(null);
  const [createOrgId, setCreateOrgId] = useState("");
  const [options, setOptions] = useState<ProductFormOptions | null>(null);

  const activeOrgId = modal?.mode === "edit" ? modal.product.organization.id : createOrgId;

  useEffect(() => {
    if (!modal || !activeOrgId) return;
    let cancelled = false;
    getProductFormOptionsAction(activeOrgId).then((result) => {
      if (!cancelled) setOptions(result);
    });
    return () => {
      cancelled = true;
    };
  }, [modal, activeOrgId]);

  function closeModal() {
    setModal(null);
    setCreateOrgId("");
    setOptions(null);
  }

  function handleSuccess() {
    closeModal();
    router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Produk</h1>
          <p className="text-sm text-ink-500">Kelola produk dari seluruh tenant.</p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setModal({ mode: "create" })}>
          <Plus size={16} /> Tambah Produk
        </Button>
      </div>

      <CrossTenantFilterBar organizations={organizations} searchPlaceholder="Cari produk..." />

      <CrossTenantProductTable
        products={products}
        onEdit={(product) => setModal({ mode: "edit", product })}
        onReviews={(product) => setReviewsProduct(product)}
      />

      <Modal
        open={modal !== null}
        onClose={closeModal}
        title={modal?.mode === "edit" ? "Edit Produk" : "Tambah Produk"}
        size="lg"
      >
        {modal?.mode === "create" && !createOrgId && (
          <FormField label="Pilih Tenant" hint="Produk baru akan dibuat untuk tenant ini.">
            <Select value={createOrgId} onChange={(e) => setCreateOrgId(e.target.value)}>
              <option value="" disabled>
                Pilih tenant...
              </option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </Select>
          </FormField>
        )}

        {modal && activeOrgId && !options && (
          <p className="py-6 text-center text-sm text-ink-500">Memuat data tenant...</p>
        )}

        {modal?.mode === "edit" && options && (
          <ProductForm
            key={modal.product.id}
            action={platformUpdateProductAction.bind(null, modal.product.organization.id)}
            submitLabel="Simpan Perubahan"
            submitVariant="platform"
            categories={options.categories}
            platforms={options.platforms}
            brands={options.brands}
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
            onCancel={closeModal}
          />
        )}

        {modal?.mode === "create" && createOrgId && options && (
          <ProductForm
            key={createOrgId}
            action={platformCreateProductAction.bind(null, createOrgId)}
            submitLabel="Simpan Produk"
            submitVariant="platform"
            categories={options.categories}
            platforms={options.platforms}
            brands={options.brands}
            onSuccess={handleSuccess}
            onCancel={closeModal}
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
