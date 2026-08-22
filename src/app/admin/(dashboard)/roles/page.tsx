import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getAllRoles } from "@/lib/roles";
import { getAllPrivileges } from "@/lib/privileges";
import { RolesManager } from "@/components/admin/RolesManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Role — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "roles")) return <AccessDenied />;

  const [roles, privileges] = await Promise.all([getAllRoles(admin.organizationId), getAllPrivileges()]);

  return <RolesManager roles={roles} privileges={privileges} />;
}
