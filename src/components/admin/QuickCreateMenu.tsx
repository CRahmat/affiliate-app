"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Plus, Package, Tags, Store, UserPlus, ShieldCheck } from "lucide-react";

const ITEMS = [
  { href: "/admin/products?new=1", label: "Produk Baru", icon: Package, privilegeKey: "products" },
  { href: "/admin/categories?new=1", label: "Kategori Baru", icon: Tags, privilegeKey: "categories" },
  { href: "/admin/platforms?new=1", label: "Platform Baru", icon: Store, privilegeKey: "platforms" },
  { href: "/admin/users?new=1", label: "Pengguna Baru", icon: UserPlus, privilegeKey: "users" },
  { href: "/admin/roles?new=1", label: "Role Baru", icon: ShieldCheck, privilegeKey: "roles" },
];

export function QuickCreateMenu({ privilegeKeys }: { privilegeKeys: string[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const items = ITEMS.filter((item) => privilegeKeys.includes(item.privilegeKey));
  if (items.length === 0) return null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:shadow-md hover:shadow-brand-600/30 active:scale-[0.98]"
      >
        <Plus size={14} /> <span className="hidden sm:inline">Tambah</span>
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-52 overflow-hidden rounded-xl border border-ink-900/10 bg-white py-1.5 shadow-xl shadow-ink-900/10">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-ink-700 transition hover:bg-brand-50 hover:text-brand-700"
            >
              <item.icon size={14} />
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
