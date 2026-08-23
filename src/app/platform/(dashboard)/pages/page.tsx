import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { listCategoryThemes } from "@/lib/categoryThemes";
import { CrossTenantBrandsManager } from "@/components/platform/CrossTenantBrandsManager";

export const metadata = { title: "Page — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformPagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; org?: string }>;
}) {
  await requirePlatformAdmin();
  const { q, org } = await searchParams;

  const [organizations, themes, brands] = await Promise.all([
    rawPrisma.organization.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    listCategoryThemes(),
    rawPrisma.brand.findMany({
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
        logoUrl: true,
        themeKey: true,
        organization: { select: { id: true, name: true } },
        _count: { select: { products: true } },
      },
    }),
  ]);

  return <CrossTenantBrandsManager brands={brands} organizations={organizations} themes={themes} />;
}
