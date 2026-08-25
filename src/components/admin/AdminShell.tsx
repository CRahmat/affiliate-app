"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, use, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Package,
  Store,
  Settings,
  Users,
  ShieldCheck,
  KeyRound,
  Menu,
  X,
  ExternalLink,
  ShoppingBag,
  ChartNoAxesCombined,
  Sparkles,
  Building2,
} from "lucide-react";
import { QuickCreateMenu } from "@/components/admin/QuickCreateMenu";
import { UserMenu } from "@/components/admin/UserMenu";
import { ProductSearchBox } from "@/components/admin/ProductSearchBox";
import { AdminSidebarSkeleton, AdminHeaderSkeleton } from "@/components/admin/AdminSkeletonShell";
import type { CurrentAdmin } from "@/lib/session";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  privilegeKey: string;
};

type NavGroup = { label: string; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Utama",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true, privilegeKey: "dashboard" },
      { href: "/admin/analytics", label: "Analytics", icon: ChartNoAxesCombined, privilegeKey: "analytics" },
    ],
  },
  {
    label: "Katalog",
    items: [
      { href: "/admin/products", label: "Produk", icon: Package, privilegeKey: "products" },
      { href: "/admin/platforms", label: "Platform", icon: Store, privilegeKey: "platforms" },
      { href: "/admin/pages", label: "Page", icon: Sparkles, privilegeKey: "pages" },
    ],
  },
  {
    label: "Pengaturan",
    items: [
      { href: "/admin/settings", label: "Pengaturan Situs", icon: Settings, privilegeKey: "settings" },
      { href: "/admin/users", label: "Pengguna", icon: Users, privilegeKey: "users" },
      { href: "/admin/roles", label: "Role", icon: ShieldCheck, privilegeKey: "roles" },
      { href: "/admin/privileges", label: "Privilege", icon: KeyRound, privilegeKey: "privileges" },
    ],
  },
];

export type AdminIdentity = { admin: CurrentAdmin; impersonatedOrgId: string | null };

/**
 * `identityPromise` (sesi admin + status impersonasi) sengaja diteruskan sebagai Promise, bukan
 * di-`await` di `layout.tsx`, supaya `<main>{children}</main>` (dan `loading.tsx` per-halaman
 * di bawahnya) tidak ikut nunggu query sesi admin selesai — hanya `AdminSidebar`/`AdminHeader`
 * yang suspend lewat `use()`. Tanpa ini, tiap navigasi yang membuat layout ini suspend akan
 * menampilkan `(dashboard)/loading.tsx` (skeleton dashboard index) alih-alih `loading.tsx`
 * milik halaman tujuan.
 */
export function AdminShell({
  identityPromise,
  children,
}: {
  identityPromise: Promise<AdminIdentity>;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-gradient-to-br from-white via-brand-50/70 to-brand-100/50 selection:bg-brand-100 selection:text-brand-700 accent-brand-600">
      <Suspense fallback={<AdminSidebarSkeleton />}>
        <AdminSidebar identityPromise={identityPromise} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      </Suspense>

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <Suspense fallback={<AdminHeaderSkeleton />}>
          <AdminHeader identityPromise={identityPromise} onOpenMobile={() => setMobileOpen(true)} />
        </Suspense>
        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

function AdminSidebar({
  identityPromise,
  mobileOpen,
  onClose,
}: {
  identityPromise: Promise<AdminIdentity>;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const { admin } = use(identityPromise);
  const pathname = usePathname();

  const nav = (
    <nav className="flex flex-1 flex-col gap-5 px-3 py-5">
      {NAV_GROUPS.map((group) => {
        const items = group.items.filter((item) => admin.privilegeKeys.includes(item.privilegeKey));
        if (items.length === 0) return null;
        return (
          <div key={group.label}>
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              {group.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {items.map((item) => {
                const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    onClick={onClose}
                    className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-brand-50 text-brand-700 shadow-sm shadow-brand-600/10"
                        : "text-ink-500 hover:bg-ink-900/5 hover:text-ink-900"
                    }`}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-r-full bg-brand-600" />
                    )}
                    <Icon size={16} strokeWidth={2} className={active ? "text-brand-600" : "text-ink-400 group-hover:text-ink-700"} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col overflow-hidden border-r border-ink-900/8 bg-white lg:flex">
        <div className="pointer-events-none absolute -left-16 -top-20 h-48 w-48 rounded-full bg-brand-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 top-40 h-32 w-32 rounded-full bg-accent-400/10 blur-2xl" />
        <div className="relative z-10 flex flex-1 flex-col">
          <SidebarBrand />
          {nav}
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50" onClick={onClose} aria-hidden />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between px-2 pt-4">
              <SidebarBrand />
              <button
                type="button"
                onClick={onClose}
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
    </>
  );
}

function AdminHeader({
  identityPromise,
  onOpenMobile,
}: {
  identityPromise: Promise<AdminIdentity>;
  onOpenMobile: () => void;
}) {
  const { admin, impersonatedOrgId } = use(identityPromise);

  return (
    <>
      {impersonatedOrgId && (
        <div className="flex items-center justify-between gap-3 bg-indigo-600 px-4 py-2 text-sm text-white sm:px-6">
          <span className="flex items-center gap-2 font-medium">
            <Building2 size={14} /> Anda mengelola data tenant ini sebagai Platform Admin
          </span>
          <Link
            href={`/platform/organizations/${impersonatedOrgId}`}
            className="shrink-0 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-semibold hover:bg-white/25"
          >
            Kembali ke Platform Admin
          </Link>
        </div>
      )}
      <header className="flex items-center gap-3 border-b border-ink-900/8 bg-white px-4 py-3 shadow-sm shadow-ink-900/[0.03] sm:px-6">
        <button
          type="button"
          onClick={onOpenMobile}
          className="rounded-lg p-2 text-ink-700 hover:bg-ink-900/5 lg:hidden"
          aria-label="Buka menu"
        >
          <Menu size={18} />
        </button>

        <div className="hidden flex-1 sm:block">
          <ProductSearchBox />
        </div>
        <div className="flex-1 sm:hidden" />

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            target="_blank"
            className="hidden items-center gap-1.5 rounded-xl border border-ink-900/10 px-3 py-2 text-sm font-medium text-ink-600 transition hover:bg-ink-900/5 sm:flex"
          >
            <ExternalLink size={14} /> Lihat Katalog
          </Link>
          <QuickCreateMenu privilegeKeys={admin.privilegeKeys} />
          <UserMenu admin={admin} />
        </div>
      </header>
    </>
  );
}

function SidebarBrand() {
  return (
    <div className="flex items-center gap-2.5 px-5 pt-6 pb-2">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-600/30">
        <ShoppingBag size={16} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-extrabold tracking-tight text-ink-900">Affiliate App</p>
        <p className="text-[11px] font-medium text-ink-400">Content Management</p>
      </div>
    </div>
  );
}
