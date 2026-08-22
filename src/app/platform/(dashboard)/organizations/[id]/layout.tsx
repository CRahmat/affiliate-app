import { notFound } from "next/navigation";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { prisma } from "@/lib/prisma";
import { OrganizationWorkspaceTabs } from "@/components/platform/OrganizationWorkspaceTabs";

export default async function OrganizationWorkspaceLayout({
  params,
  children,
}: {
  params: Promise<{ id: string }>;
  children: React.ReactNode;
}) {
  await requirePlatformAdmin();
  const { id } = await params;

  const organization = await prisma.organization.findUnique({ where: { id }, select: { id: true, name: true } });
  if (!organization) notFound();

  return (
    <div className="flex flex-col gap-6">
      <OrganizationWorkspaceTabs organizationId={organization.id} organizationName={organization.name} />
      {children}
    </div>
  );
}
