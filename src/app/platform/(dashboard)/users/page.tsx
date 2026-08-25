import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { CrossTenantUsersManager } from "@/components/platform/CrossTenantUsersManager";

export const metadata = { title: "Pengguna — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformPenggunaPage({
  searchParams,
}: {
  searchParams: Promise<{ org?: string }>;
}) {
  await requirePlatformAdmin();
  const { org } = await searchParams;

  const organizations = await rawPrisma.organization.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return <CrossTenantUsersManager organizations={organizations} organizationId={org} />;
}
