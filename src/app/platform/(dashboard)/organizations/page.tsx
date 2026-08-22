import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { OrganizationsManager } from "@/components/platform/OrganizationsManager";
import { reconcileSubscriptionStatus } from "@/lib/subscriptionServer";

export const metadata = { title: "Organisasi — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrganizationsPage() {
  await requirePlatformAdmin();

  const organizations = await prisma.organization.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      createdAt: true,
      subscriptionStatus: true,
      subscriptionExpiresAt: true,
      _count: { select: { domains: true, adminUsers: true, products: true } },
    },
  });

  const reconciled = await Promise.all(
    organizations.map(async (org) => ({
      ...org,
      subscriptionStatus: await reconcileSubscriptionStatus(org),
    }))
  );

  return <OrganizationsManager organizations={reconciled} />;
}
