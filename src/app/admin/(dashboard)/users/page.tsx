import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";
import { getRoleOptions } from "@/lib/roles";
import { UsersManager } from "@/components/admin/UsersManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import {
  platformCreateUserAction,
  platformUpdateUserAction,
  platformDeleteUserAction,
} from "@/app/platform/(dashboard)/organizations/[id]/users/actions";

export const metadata = { title: "Pengguna — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "users")) return <AccessDenied />;

  const roles = await getRoleOptions(admin.organizationId);

  const override = getPlatformOverrideContext();
  if (!override) return <UsersManager roles={roles} currentUserId={admin.id} />;

  return (
    <UsersManager
      roles={roles}
      currentUserId={admin.id}
      basePath={`/platform/organizations/${override.organizationId}/users`}
      organizationId={override.organizationId}
      createAction={platformCreateUserAction.bind(null, override.organizationId)}
      updateAction={platformUpdateUserAction.bind(null, override.organizationId)}
      deleteAction={platformDeleteUserAction.bind(null, override.organizationId)}
      theme="platform"
    />
  );
}
