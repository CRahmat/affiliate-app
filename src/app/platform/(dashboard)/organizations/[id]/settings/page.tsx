import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import AdminSettingsPage from "@/app/admin/(dashboard)/settings/page";

export const metadata = { title: "Pengaturan Situs Tenant — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrgSettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const platformAdmin = await requirePlatformAdmin();
  const { id } = await params;

  return runAsPlatformAdmin(
    { organizationId: id, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => AdminSettingsPage()
  );
}
