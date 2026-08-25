import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import AdminPagesPage from "@/app/admin/(dashboard)/pages/page";

export const metadata = { title: "Page Tenant — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrgPagesPage({ params }: { params: Promise<{ id: string }> }) {
  const platformAdmin = await requirePlatformAdmin();
  const { id } = await params;

  return runAsPlatformAdmin(
    { organizationId: id, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => AdminPagesPage()
  );
}
