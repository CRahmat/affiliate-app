import { Building2 } from "lucide-react";
import { PlatformLoginForm } from "@/components/platform/PlatformLoginForm";

export const metadata = { title: "Login Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="platform-theme relative flex min-h-dvh items-center justify-center overflow-hidden bg-ink-950 px-4 selection:bg-indigo-100 selection:text-indigo-700 accent-indigo-600">
      <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-64 w-64 rounded-full bg-violet-500/15 blur-3xl" />

      <div className="relative w-full max-w-sm rounded-2xl bg-cream-50 p-8 shadow-2xl shadow-black/40 ring-1 ring-white/5">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-md shadow-indigo-600/30">
            <Building2 size={20} />
          </div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Platform Admin</p>
          <h1 className="mt-1 text-xl font-bold text-ink-900">Kelola Semua Olatform</h1>
          <p className="mt-1 text-sm text-ink-500">Khusus tim platform untuk mengelola organisasi.</p>
        </div>
        <PlatformLoginForm next={next ?? "/platform/organizations"} />
      </div>
    </main>
  );
}
