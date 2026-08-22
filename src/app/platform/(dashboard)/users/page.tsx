import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { CrossTenantUsersManager } from "@/components/platform/CrossTenantUsersManager";

export const metadata = { title: "Pengguna — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformPenggunaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; org?: string }>;
}) {
  await requirePlatformAdmin();
  const { q, org } = await searchParams;

  const [organizations, users] = await Promise.all([
    rawPrisma.organization.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    rawPrisma.adminUser.findMany({
      where: {
        ...(org ? { organizationId: org } : {}),
        ...(q ? { OR: [{ name: { contains: q } }, { email: { contains: q } }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        name: true,
        email: true,
        lastLoginAt: true,
        role: { select: { id: true, name: true } },
        organization: { select: { id: true, name: true } },
      },
    }),
  ]);

  return <CrossTenantUsersManager users={users} organizations={organizations} />;
}
