"use client";

import Image from "next/image";
import { Pencil, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { platformDeleteProductAction } from "@/app/platform/(dashboard)/organizations/[id]/products/actions";
import { formatPrice } from "@/lib/format";
import { platformBadgeClass } from "@/lib/platformColors";
import type { ProductListItem } from "@/components/admin/ProductTable";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";

export type CrossTenantProductListItem = ProductListItem & { organization: { id: string; name: string } };

export function CrossTenantProductTable({
  products,
  onEdit,
  onReviews,
}: {
  products: CrossTenantProductListItem[];
  onEdit: (product: CrossTenantProductListItem) => void;
  onReviews: (product: CrossTenantProductListItem) => void;
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Tidak ada produk yang cocok.
      </div>
    );
  }

  const renderProduct: DataTableSlot<CrossTenantProductListItem> = (_data, row) => (
    <div className="flex items-center gap-3">
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
        <Image src={row.imageUrl} alt={row.name} fill sizes="44px" className="object-cover" />
      </div>
      <div className="min-w-0">
        <p className="truncate font-medium text-ink-900">{row.name}</p>
        <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
          {row.category.name}
          {row.platformLinks.map((pl) => (
            <span
              key={pl.platformId}
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${platformBadgeClass(pl.platform.color)}`}
            >
              {pl.platform.name}
            </span>
          ))}
        </p>
      </div>
    </div>
  );

  const renderOrganization: DataTableSlot<CrossTenantProductListItem> = (_data, row) => (
    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
      {row.organization.name}
    </span>
  );

  const renderPrice: DataTableSlot<CrossTenantProductListItem> = (_data, row) => (
    <div>
      <p className="font-semibold text-ink-900">{formatPrice(row.price)}</p>
      {row.compareAtPrice && <p className="text-xs text-ink-500 line-through">{formatPrice(row.compareAtPrice)}</p>}
    </div>
  );

  const renderActions: DataTableSlot<CrossTenantProductListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Button type="button" variant="secondary" size="sm" onClick={() => onReviews(row)}>
        <MessageSquareText size={12} /> Review{row.reviews.length > 0 ? ` (${row.reviews.length})` : ""}
      </Button>
      <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(row)}>
        <Pencil size={12} /> Edit
      </Button>
      <DeleteProductButton
        id={row.id}
        name={row.name}
        action={platformDeleteProductAction.bind(null, row.organization.id)}
      />
    </div>
  );

  return (
    <AdminDataTable
      data={products}
      emptyMessage="Tidak ada produk yang cocok."
      columns={[
        { title: "Produk", data: "name" },
        { title: "Organisasi", data: "organization.name" },
        { title: "Harga", data: "price", type: "num" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "220px" },
      ]}
      slots={{ 0: renderProduct, 1: renderOrganization, 2: renderPrice, 3: renderActions }}
    />
  );
}
