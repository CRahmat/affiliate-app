import { requireAdmin, hasPrivilege } from "@/lib/session";
import { PrivilegesManager } from "@/components/admin/PrivilegesManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Privilege — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminPrivilegesPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "privileges")) return <AccessDenied />;

  return <PrivilegesManager />;
}
