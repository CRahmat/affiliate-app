import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/session";
import { IMPERSONATION_COOKIE_NAME } from "@/lib/auth";
import { AdminShell, type AdminIdentity } from "@/components/admin/AdminShell";

/**
 * Layout ini sengaja TIDAK `async`/`await` sesi admin secara langsung — `proxy.ts` sudah
 * memblokir akses tanpa cookie sesi yang valid sebelum mencapai layout ini, jadi query
 * `getCurrentAdmin()` (DB call) di bawah aman diteruskan sebagai Promise ke `AdminShell`
 * lewat `use()`. Kalau di-`await` di sini, `<main>{children}</main>` ikut ter-block, dan
 * setiap navigasi yang membuat layout ini suspend akan menampilkan `(dashboard)/loading.tsx`
 * (skeleton dashboard index) alih-alih `loading.tsx` milik halaman tujuan yang sebenarnya.
 */
export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell identityPromise={getIdentity()}>{children}</AdminShell>;
}

async function getIdentity(): Promise<AdminIdentity> {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  const cookieStore = await cookies();
  const impersonatedOrgId = cookieStore.get(IMPERSONATION_COOKIE_NAME)?.value ?? null;

  return { admin, impersonatedOrgId };
}
