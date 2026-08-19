import Link from "next/link";
import { LogoutButton } from "@/components/admin/LogoutButton";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-cream-200">
      <header className="border-b border-ink-900/10 bg-cream-50">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/admin" className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold tracking-tight text-ink-900">
              Affiliate App
            </span>
            <span className="text-xs font-semibold uppercase tracking-widest text-brand-500">
              CMS
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              className="hidden text-sm font-medium text-ink-500 transition hover:text-ink-900 sm:block"
            >
              Lihat katalog ↗
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
