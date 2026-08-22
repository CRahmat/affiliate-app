import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/session";
import { IMPERSONATION_COOKIE_NAME } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  const cookieStore = await cookies();
  const impersonatedOrgId = cookieStore.get(IMPERSONATION_COOKIE_NAME)?.value ?? null;

  return (
    <AdminShell admin={admin} impersonatedOrgId={impersonatedOrgId}>
      {children}
    </AdminShell>
  );
}
