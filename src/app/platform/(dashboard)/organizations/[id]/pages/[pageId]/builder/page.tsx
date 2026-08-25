import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import AdminPageBuilderPage from "@/app/admin/(dashboard)/pages/[id]/builder/page";

export const metadata = { title: "Landing Page — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrgPageBuilderPage({
  params,
}: {
  params: Promise<{ id: string; pageId: string }>;
}) {
  const platformAdmin = await requirePlatformAdmin();
  const { id, pageId } = await params;

  return runAsPlatformAdmin(
    { organizationId: id, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => AdminPageBuilderPage({ params: Promise.resolve({ id: pageId }) })
  );
}
