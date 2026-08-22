import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getRoleOptions } from "@/lib/roles";
import { UsersManager } from "@/components/admin/UsersManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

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

  return <UsersManager users={users} roles={roles} currentUserId={admin.id} />;
}
