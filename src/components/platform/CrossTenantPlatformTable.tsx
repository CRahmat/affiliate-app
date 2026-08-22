"use client";

import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DeleteEntityButton } from "@/components/admin/DeleteEntityButton";
import { platformDeletePlatformAction } from "@/app/platform/(dashboard)/organizations/[id]/platforms/actions";
import { platformBadgeClass } from "@/lib/platformColors";

export type CrossTenantPlatformListItem = {
  id: string;
  name: string;
  slug: string;
  color: string;
  _count: { productLinks: number };
  organization: { id: string; name: string };
};

export function CrossTenantPlatformTable({
  platforms,
  onEdit,
}: {
  platforms: CrossTenantPlatformListItem[];
  onEdit: (platform: CrossTenantPlatformListItem) => void;
}) {
  if (platforms.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Tidak ada platform yang cocok.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="flex items-center justify-between border-b border-ink-900/8 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-ink-400">
        <span>Daftar platform</span>
        <span>{platforms.length} platform</span>
      </div>
      <ul className="divide-y divide-ink-900/8">
        {platforms.map((platform) => (
          <li key={platform.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${platformBadgeClass(platform.color)}`}>
              {platform.name}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-xs text-ink-500">
                /{platform.slug} · {platform._count.productLinks} produk
              </p>
            </div>

            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
              {platform.organization.name}
            </span>

            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => onEdit(platform)}>
                <Pencil size={12} /> Edit
              </Button>
              <DeleteEntityButton
                id={platform.id}
                name={platform.name}
                confirmLabel={`Hapus platform "{name}"? Tindakan ini tidak bisa dibatalkan.`}
                action={platformDeletePlatformAction.bind(null, platform.organization.id)}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
