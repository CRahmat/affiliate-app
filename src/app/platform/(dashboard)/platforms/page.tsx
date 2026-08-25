import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { CrossTenantPlatformsManager } from "@/components/platform/CrossTenantPlatformsManager";

export const metadata = { title: "Platform — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformPlatformLinksPage({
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

  return <CrossTenantPlatformsManager organizations={organizations} organizationId={org} />;
}
