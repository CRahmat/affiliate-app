import { requirePlatformAdmin } from "@/lib/platformSession";
import { OrganizationsManager } from "@/components/platform/OrganizationsManager";

export const metadata = { title: "Organisasi — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrganizationsPage() {
  await requirePlatformAdmin();

  return <OrganizationsManager />;
}
