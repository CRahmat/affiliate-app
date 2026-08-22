import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import AdminPlatformsPage from "@/app/admin/(dashboard)/platforms/page";

export const metadata = { title: "Platform Tenant — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrgPlatformsPage({ params }: { params: Promise<{ id: string }> }) {
  const platformAdmin = await requirePlatformAdmin();
  const { id } = await params;

  return runAsPlatformAdmin(
    { organizationId: id, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => AdminPlatformsPage()
  );
}
