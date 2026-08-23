import { getAllBrands } from "@/lib/brands";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";
import { listCategoryThemes } from "@/lib/categoryThemes";
import { BrandsManager } from "@/components/admin/BrandsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import {
  platformCreateBrandAction,
  platformUpdateBrandAction,
  platformDeleteBrandAction,
  platformReorderBrandsAction,
} from "@/app/platform/(dashboard)/organizations/[id]/pages/actions";

export const metadata = { title: "Page — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "brands")) return <AccessDenied />;
  const [brands, themes] = await Promise.all([getAllBrands(), listCategoryThemes()]);

  const override = getPlatformOverrideContext();
  if (!override) return <BrandsManager brands={brands} themes={themes} />;

  return (
    <BrandsManager
      brands={brands}
      themes={themes}
      basePath={`/platform/organizations/${override.organizationId}/pages`}
      createAction={platformCreateBrandAction.bind(null, override.organizationId)}
      updateAction={platformUpdateBrandAction.bind(null, override.organizationId)}
      deleteAction={platformDeleteBrandAction.bind(null, override.organizationId)}
      reorderAction={platformReorderBrandsAction.bind(null, override.organizationId)}
      theme="platform"
    />
  );
}
