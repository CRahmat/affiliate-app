import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { CrossTenantPlatformsManager } from "@/components/platform/CrossTenantPlatformsManager";

export const metadata = { title: "Platform — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformPlatformLinksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; org?: string }>;
}) {
  await requirePlatformAdmin();
  const { q, org } = await searchParams;

  const [organizations, platforms] = await Promise.all([
    rawPrisma.organization.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    rawPrisma.platform.findMany({
      where: {
        ...(org ? { organizationId: org } : {}),
        ...(q ? { name: { contains: q } } : {}),
      },
      orderBy: { name: "asc" },
      take: 200,
      select: {
        id: true,
        name: true,
        slug: true,
        color: true,
        organization: { select: { id: true, name: true } },
        _count: { select: { productLinks: true } },
      },
    }),
  ]);

  return <CrossTenantPlatformsManager platforms={platforms} organizations={organizations} />;
}
