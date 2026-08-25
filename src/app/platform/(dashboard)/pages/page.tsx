import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { listCategoryThemes } from "@/lib/categoryThemes";
import { CrossTenantPagesManager } from "@/components/platform/CrossTenantPagesManager";

export const metadata = { title: "Page — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformPagesPage({
  searchParams,
}: {
  searchParams: Promise<{ org?: string }>;
}) {
  await requirePlatformAdmin();
  const { org } = await searchParams;

  const [organizations, themes] = await Promise.all([
    rawPrisma.organization.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    listCategoryThemes(),
  ]);

  return <CrossTenantPagesManager organizations={organizations} themes={themes} organizationId={org} />;
}
