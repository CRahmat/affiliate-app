import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import AdminProductsPage from "@/app/admin/(dashboard)/products/page";

export const metadata = { title: "Produk Tenant — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformOrgProductsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ search?: string }>;
}) {
  const platformAdmin = await requirePlatformAdmin();
  const { id } = await params;

  return runAsPlatformAdmin(
    { organizationId: id, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => AdminProductsPage({ searchParams })
  );
}
