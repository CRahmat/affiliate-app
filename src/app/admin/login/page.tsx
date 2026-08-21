import { ShoppingBag } from "lucide-react";
import { LoginForm } from "@/components/admin/LoginForm";
import { getSiteSettings } from "@/lib/settings";

export const metadata = { title: "Login Admin — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const settings = await getSiteSettings();

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-ink-950 px-4 selection:bg-brand-100 selection:text-brand-700 accent-brand-600">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-brand-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-accent-500/15 blur-3xl" />

      <div className="relative w-full max-w-sm rounded-2xl bg-cream-50 p-8 shadow-2xl shadow-black/40 ring-1 ring-white/5">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-md shadow-brand-600/30">
            <ShoppingBag size={20} />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
            {settings.siteName}
          </p>
          <h1 className="mt-1 text-xl font-bold text-ink-900">Masuk ke CMS</h1>
          <p className="mt-1 text-sm text-ink-500">
            Khusus admin untuk mengelola katalog produk.
          </p>
        </div>
        <LoginForm next={next ?? "/admin"} />
      </div>
    </main>
  );
}
