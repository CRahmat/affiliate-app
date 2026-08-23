"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Package,
  Sparkles,
  Store,
  Users,
  Settings,
  ChartNoAxesCombined,
  Palette,
  Blocks,
} from "lucide-react";
import { platformLogoutAction } from "@/app/platform/actions";
import type { CurrentPlatformAdmin } from "@/lib/platformSession";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
};

type NavGroup = { label: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Utama",
    items: [
      { href: "/platform", label: "Dashboard", icon: LayoutDashboard, exact: true },
      { href: "/platform/organizations", label: "Organisasi", icon: Building2 },
      { href: "/platform/themes", label: "Tema", icon: Palette },
      { href: "/platform/components", label: "Komponen", icon: Blocks },
    ],
  },
  {
    label: "Data Tenant",
    items: [
      { href: "/platform/product-dashboard", label: "Dashboard Produk", icon: ChartNoAxesCombined },
      { href: "/platform/products", label: "Produk", icon: Package },
      { href: "/platform/pages", label: "Page", icon: Sparkles },
      { href: "/platform/platforms", label: "Platform", icon: Store },
      { href: "/platform/users", label: "Pengguna", icon: Users },
      { href: "/platform/settings", label: "Pengaturan", icon: Settings },
    ],
  },
];

export function PlatformShell({
  admin,
  children,
}: {
  admin: CurrentPlatformAdmin;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const nav = (
    <nav className="flex flex-1 flex-col gap-5 px-3 py-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-indigo-50 text-indigo-700 shadow-sm shadow-indigo-600/10"
                      : "text-ink-500 hover:bg-ink-900/5 hover:text-ink-900"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r-full bg-indigo-600" />
                  )}
                  <Icon
                    size={16}
                    strokeWidth={2}
                    className={active ? "text-indigo-600" : "text-ink-400 group-hover:text-ink-700"}
                  />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="platform-theme min-h-dvh bg-gradient-to-br from-white via-indigo-50/70 to-violet-100/50 selection:bg-indigo-100 selection:text-indigo-700 accent-indigo-600">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col overflow-hidden border-r border-ink-900/8 bg-white lg:flex">
        <div className="pointer-events-none absolute -left-16 -top-20 h-48 w-48 rounded-full bg-indigo-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 top-40 h-32 w-32 rounded-full bg-violet-400/10 blur-2xl" />
        <div className="relative z-10 flex flex-1 flex-col">
          <SidebarBrand />
          {nav}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between px-2 pt-4">
              <SidebarBrand />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="mr-2 rounded-lg p-1.5 text-ink-500 hover:bg-ink-900/5"
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="flex items-center gap-3 border-b border-ink-900/8 bg-white px-4 py-3 shadow-sm shadow-ink-900/[0.03] sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-ink-700 hover:bg-ink-900/5 lg:hidden"
            aria-label="Buka menu"
          >
            <Menu size={18} />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-ink-500 sm:inline">{admin.email}</span>
            <form action={platformLogoutAction}>
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-500 transition hover:bg-ink-900/5 hover:text-ink-900"
              >
                <LogOut size={14} /> Keluar
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarBrand() {
  return (
    <div className="flex items-center gap-2.5 px-5 pt-6 pb-2">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-md shadow-indigo-600/30">
        <Building2 size={16} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold tracking-tight text-ink-900">Platform Admin</p>
        <p className="text-[11px] font-medium text-ink-400">Kelola Platform</p>
      </div>
    </div>
  );
}
