"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Package, Sparkles, Store, Settings, Users } from "lucide-react";

type Tab = { href: string; label: string; icon: typeof LayoutGrid; exact?: boolean };

export function OrganizationWorkspaceTabs({
  organizationId,
  organizationName,
}: {
  organizationId: string;
  organizationName: string;
}) {
  const pathname = usePathname();
  const base = `/platform/organizations/${organizationId}`;

  const tabs: Tab[] = [
    { href: base, label: "Ringkasan", icon: LayoutGrid, exact: true },
    { href: `${base}/products`, label: "Produk", icon: Package },
    { href: `${base}/pages`, label: "Page", icon: Sparkles },
    { href: `${base}/platforms`, label: "Platform", icon: Store },
    { href: `${base}/users`, label: "Pengguna", icon: Users },
    { href: `${base}/settings`, label: "Pengaturan", icon: Settings },
  ];

  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">{organizationName}</p>
      <div className="flex flex-wrap gap-1 border-b border-ink-900/8">
        {tabs.map((tab) => {
          const active = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-ink-500 hover:text-ink-900"
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
