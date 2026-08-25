import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getAllPrivileges } from "@/lib/privileges";
import { RolesManager } from "@/components/admin/RolesManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Role — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "roles")) return <AccessDenied />;

  const privileges = await getAllPrivileges();

  return <RolesManager privileges={privileges} />;
}
