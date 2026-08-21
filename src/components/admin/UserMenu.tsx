"use client";

import { useEffect, useRef, useState } from "react";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

export function UserMenu({
  admin,
}: {
  admin: { name: string; email: string; role: { name: string } };
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-sm font-bold text-white shadow-sm shadow-brand-600/25 ring-2 ring-white transition hover:shadow-md active:scale-95"
        aria-label="Menu akun"
      >
        {admin.name.charAt(0).toUpperCase()}
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-ink-900/10 bg-white py-1.5 shadow-xl shadow-ink-900/10">
          <div className="border-b border-ink-900/10 bg-canvas-50 px-3.5 py-2.5">
            <p className="truncate text-sm font-semibold text-ink-900">{admin.name}</p>
            <p className="truncate text-xs text-ink-500">{admin.email}</p>
            <span className="mt-1.5 inline-block rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-700">
              {admin.role.name}
            </span>
          </div>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={16} /> Keluar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
