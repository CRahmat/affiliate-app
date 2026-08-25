import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { CrossTenantProductsManager } from "@/components/platform/CrossTenantProductsManager";

export const metadata = { title: "Produk — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformProdukPage({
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

  return <CrossTenantProductsManager organizations={organizations} organizationId={org} />;
}
