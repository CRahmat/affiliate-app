import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import AdminUsersPage from "@/app/admin/(dashboard)/users/page";

export const metadata = { title: "Pengguna Tenant — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrgUsersPage({ params }: { params: Promise<{ id: string }> }) {
  const platformAdmin = await requirePlatformAdmin();
  const { id } = await params;

  return runAsPlatformAdmin(
    { organizationId: id, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => AdminUsersPage()
  );
}
