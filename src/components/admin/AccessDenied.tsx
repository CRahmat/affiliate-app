import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function AccessDenied() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <ShieldAlert size={26} />
      </div>
      <h1 className="text-xl font-bold text-ink-900">Akses Ditolak</h1>
      <p className="mt-1.5 max-w-sm text-sm text-ink-500">
        Role kamu tidak punya akses ke halaman ini. Hubungi Super Admin kalau butuh akses tambahan.
      </p>
      <Link
        href="/admin"
        className="mt-5 rounded-xl bg-gradient-to-b from-brand-500 to-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand-600/25 transition hover:shadow-md"
      >
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
