import { LoginForm } from "@/components/admin/LoginForm";

export const metadata = { title: "Login Admin — Affiliate App" };

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center bg-ink-950 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-cream-50 p-8 shadow-2xl shadow-black/30">
        <div className="mb-6 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">
            Affiliate App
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
