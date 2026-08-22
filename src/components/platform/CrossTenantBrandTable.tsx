"use client";

import Link from "next/link";
import Image from "next/image";
import { Pencil, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { platformDeleteBrandAction } from "@/app/platform/(dashboard)/organizations/[id]/pages/actions";
import { getCategoryTheme } from "@/lib/categoryThemes";

export type CrossTenantBrandListItem = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  themeKey: string;
  _count: { products: number };
  organization: { id: string; name: string };
};

export function CrossTenantBrandTable({
  brands,
  onEdit,
}: {
  brands: CrossTenantBrandListItem[];
  onEdit: (brand: CrossTenantBrandListItem) => void;
}) {
  if (brands.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Tidak ada halaman yang cocok.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>Daftar page</span>
        <span>{brands.length} page</span>
      </div>
      <ul className="divide-y divide-ink-900/8">
        {brands.map((brand) => {
          const theme = getCategoryTheme(brand.themeKey);
          return (
            <li key={brand.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              {brand.logoUrl ? (
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-ink-900/5">
                  <Image src={brand.logoUrl} alt={brand.name} fill sizes="36px" className="object-cover" />
                </div>
              ) : (
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-black text-white"
                  style={{ backgroundColor: theme.accent }}
                >
                  {brand.name.charAt(0)}
                </span>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink-900">{brand.name}</p>
                <p className="text-xs text-ink-500">
                  /{brand.slug} · {brand._count.products} produk
                </p>
              </div>

              <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {brand.organization.name}
              </span>

              <div className="flex shrink-0 items-center gap-2">
                <Link href={`/platform/organizations/${brand.organization.id}/pages/${brand.id}/builder`}>
                  <Button type="button" variant="secondary" size="sm">
                    <LayoutTemplate size={12} /> Kelola Konten
                  </Button>
                </Link>
                <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(brand)}>
                  <Pencil size={12} /> Edit
                </Button>
                <DeleteEntityButton
                  id={brand.id}
                  name={brand.name}
                  confirmLabel={`Hapus halaman "{name}"? Tindakan ini tidak bisa dibatalkan.`}
                  action={platformDeleteBrandAction.bind(null, brand.organization.id)}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
