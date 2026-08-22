"use client";

import Image from "next/image";
import { Pencil, MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";
import { platformDeleteProductAction } from "@/app/platform/(dashboard)/organizations/[id]/products/actions";
import { formatPrice } from "@/lib/format";
import { platformBadgeClass } from "@/lib/platformColors";
import type { ProductListItem } from "@/components/admin/ProductTable";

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

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>Daftar produk</span>
        <span>{products.length} produk</span>
      </div>
      <ul className="divide-y divide-ink-900/8">
        {products.map((product) => (
          <li key={product.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-ink-900/5">
              <Image src={product.imageUrl} alt={product.name} fill sizes="48px" className="object-cover" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink-900">{product.name}</p>
              <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-500">
                {product.category.name}
                {product.platformLinks.map((pl) => (
                  <span
                    key={pl.platformId}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${platformBadgeClass(pl.platform.color)}`}
                  >
                    {pl.platform.name}
                  </span>
                ))}
              </p>
            </div>

            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {product.organization.name}
            </span>

            <div className="hidden shrink-0 text-right sm:block">
              <p className="font-semibold text-ink-900">{formatPrice(product.price)}</p>
              {product.compareAtPrice && (
                <p className="text-xs text-ink-500 line-through">{formatPrice(product.compareAtPrice)}</p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => onReviews(product)}>
                <MessageSquareText size={12} /> Review{product.reviews.length > 0 ? ` (${product.reviews.length})` : ""}
              </Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(product)}>
                <Pencil size={12} /> Edit
              </Button>
              <DeleteProductButton
                id={product.id}
                name={product.name}
                action={platformDeleteProductAction.bind(null, product.organization.id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
