import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import AdminBrandBuilderPage from "@/app/admin/(dashboard)/pages/[id]/builder/page";

export const metadata = { title: "Landing Page — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrgBrandBuilderPage({
  params,
}: {
  params: Promise<{ id: string; brandId: string }>;
}) {
  const platformAdmin = await requirePlatformAdmin();
  const { id, brandId } = await params;

  return runAsPlatformAdmin(
    { organizationId: id, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => AdminBrandBuilderPage({ params: Promise.resolve({ id: brandId }) })
  );
}
