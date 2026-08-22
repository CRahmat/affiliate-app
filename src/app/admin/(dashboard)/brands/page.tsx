import { getAllBrands } from "@/lib/brands";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { BrandsManager } from "@/components/admin/BrandsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Merek — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "brands")) return <AccessDenied />;
  const brands = await getAllBrands();

  return <BrandsManager brands={brands} />;
}
