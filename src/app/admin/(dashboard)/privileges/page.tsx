import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getAllPrivileges } from "@/lib/privileges";
import { PrivilegesManager } from "@/components/admin/PrivilegesManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Privilege — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminPrivilegesPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "privileges")) return <AccessDenied />;

  const privileges = await getAllPrivileges();

  return <PrivilegesManager privileges={privileges} />;
}
