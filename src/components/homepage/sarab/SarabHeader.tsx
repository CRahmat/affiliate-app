"use client";

import Link from "next/link";
import { useState } from "react";
import { Mail, Menu, Phone, ShoppingBag, UtensilsCrossed, X } from "lucide-react";
import { SearchToggle } from "@/components/catalog/SearchToggle";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/produk", label: "Menu" },
  { href: "/halaman", label: "Merek" },
];

export function SarabHeader({
  siteName,
  contactWhatsapp,
  contactEmail,
}: {
  siteName: string;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {(contactWhatsapp || contactEmail) && (
        <div className="hidden bg-ink-950 py-2 text-xs text-white/70 sm:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-5">
              {contactWhatsapp && (
                <span className="flex items-center gap-1.5">
                  <Phone size={12} className="text-accent-400" /> {contactWhatsapp}
                </span>
              )}
              {contactEmail && (
                <span className="flex items-center gap-1.5">
                  <Mail size={12} className="text-accent-400" /> {contactEmail}
                </span>
              )}
            </div>
            <span className="rounded-full bg-brand-600 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wide">
              Diskon Spesial Hari Ini
            </span>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-accent-500 text-white shadow-md">
              <UtensilsCrossed size={19} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xl font-black text-ink-950">{siteName}</span>
              <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-ink-400">
                Fast Food &amp; Restaurant
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-700 lg:flex">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} className="transition hover:text-brand-600">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <SearchToggle className="hidden sm:flex" />
            <Link
              href="/produk"
              className="hidden items-center gap-1.5 rounded-lg bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 sm:inline-flex"
            >
              <ShoppingBag size={14} /> Pesan Sekarang
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-600 transition hover:bg-brand-50 lg:hidden"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="flex flex-col gap-1 border-t border-ink-900/10 px-4 pb-4 pt-2 lg:hidden">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-2 py-2.5 text-sm font-medium text-ink-700 transition hover:bg-brand-50 hover:text-brand-600"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
