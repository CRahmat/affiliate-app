import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { OrganizationDetail } from "@/components/platform/OrganizationDetail";
import { reconcileSubscriptionStatus } from "@/lib/subscriptionServer";

export const metadata = { title: "Detail Organisasi — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePlatformAdmin();
  const { id } = await params;

  const organization = await prisma.organization.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      subscriptionStatus: true,
      subscriptionExpiresAt: true,
      subscriptionNotes: true,
      domains: { select: { id: true, hostname: true }, orderBy: { createdAt: "asc" } },
      adminUsers: {
        select: { id: true, name: true, email: true, lastLoginAt: true },
        orderBy: { createdAt: "asc" },
      },
      subscriptionRenewals: {
        select: { id: true, durationMonths: true, previousExpiresAt: true, newExpiresAt: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!organization) notFound();

  const subscriptionStatus = await reconcileSubscriptionStatus(organization);

  return (
    <OrganizationDetail
      organizationId={organization.id}
      name={organization.name}
      subscriptionStatus={subscriptionStatus}
      subscriptionExpiresAt={organization.subscriptionExpiresAt}
      subscriptionNotes={organization.subscriptionNotes}
      domains={organization.domains}
      adminUsers={organization.adminUsers}
      renewals={organization.subscriptionRenewals}
    />
  );
}
