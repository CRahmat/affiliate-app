import { getAllPages } from "@/lib/pages";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";
import { listCategoryThemes } from "@/lib/categoryThemes";
import { PagesManager } from "@/components/admin/PagesManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import {
  platformCreatePageAction,
  platformUpdatePageAction,
  platformDeletePageAction,
  platformReorderPagesAction,
} from "@/app/platform/(dashboard)/organizations/[id]/pages/actions";

export const metadata = { title: "Page — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "pages")) return <AccessDenied />;
  const [pages, themes] = await Promise.all([getAllPages(), listCategoryThemes()]);

  const override = getPlatformOverrideContext();
  if (!override) return <PagesManager pages={pages} themes={themes} />;

  return (
    <PagesManager
      pages={pages}
      themes={themes}
      basePath={`/platform/organizations/${override.organizationId}/pages`}
      createAction={platformCreatePageAction.bind(null, override.organizationId)}
      updateAction={platformUpdatePageAction.bind(null, override.organizationId)}
      deleteAction={platformDeletePageAction.bind(null, override.organizationId)}
      reorderAction={platformReorderPagesAction.bind(null, override.organizationId)}
      theme="platform"
    />
  );
}
