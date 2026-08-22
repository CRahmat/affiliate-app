import { getAllPlatforms } from "@/lib/platforms";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";
import { PlatformsManager } from "@/components/admin/PlatformsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import {
  platformCreatePlatformAction,
  platformUpdatePlatformAction,
  platformDeletePlatformAction,
  platformReorderPlatformsAction,
} from "@/app/platform/(dashboard)/organizations/[id]/platforms/actions";

export const metadata = { title: "Platform — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminPlatformsPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "platforms")) return <AccessDenied />;
  const platforms = await getAllPlatforms();

  const override = getPlatformOverrideContext();
  if (!override) return <PlatformsManager platforms={platforms} />;

  return (
    <PlatformsManager
      platforms={platforms}
      basePath={`/platform/organizations/${override.organizationId}/platforms`}
      createAction={platformCreatePlatformAction.bind(null, override.organizationId)}
      updateAction={platformUpdatePlatformAction.bind(null, override.organizationId)}
      deleteAction={platformDeletePlatformAction.bind(null, override.organizationId)}
      reorderAction={platformReorderPlatformsAction.bind(null, override.organizationId)}
      theme="platform"
    />
  );
}
