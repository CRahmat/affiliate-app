import { prisma } from "@/lib/prisma";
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

  const [users, roles] = await Promise.all([
    prisma.adminUser.findMany({
      where: { organizationId: admin.organizationId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        lastLoginAt: true,
        role: { select: { id: true, name: true } },
      },
    }),
    getRoleOptions(admin.organizationId),
  ]);

  const override = getPlatformOverrideContext();
  if (!override) return <UsersManager users={users} roles={roles} currentUserId={admin.id} />;

  return (
    <UsersManager
      users={users}
      roles={roles}
      currentUserId={admin.id}
      basePath={`/platform/organizations/${override.organizationId}/users`}
      createAction={platformCreateUserAction.bind(null, override.organizationId)}
      updateAction={platformUpdateUserAction.bind(null, override.organizationId)}
      deleteAction={platformDeleteUserAction.bind(null, override.organizationId)}
      theme="platform"
    />
  );
}
