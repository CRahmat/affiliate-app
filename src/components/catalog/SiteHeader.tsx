import Link from "next/link";
import { Gem } from "lucide-react";
import { SearchToggle } from "@/components/catalog/SearchToggle";

const NAV_ITEMS = [
  { href: "/produk", label: "Semua Produk", shortLabel: "Produk" },
  { href: "/halaman", label: "Merek", shortLabel: "Merek" },
];

export function SiteHeader({ siteName, tagline }: { siteName: string; tagline?: string }) {
  return (
    <header className="sticky top-0 z-40 bg-cream-50/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-950 text-accent-400">
            <Gem size={15} />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-wide text-ink-950">{siteName}</span>
            {tagline && (
              <span className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.25em] text-brand-500">
                {tagline}
              </span>
            )}
          </span>
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium tracking-wide text-ink-700 sm:gap-8">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-ink-950">
              <span className="sm:hidden">{item.shortLabel}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          ))}
          <SearchToggle />
        </nav>
      </div>
    </header>
  );
}
