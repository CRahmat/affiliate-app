import { getAllPlatforms } from "@/lib/platforms";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { PlatformsManager } from "@/components/admin/PlatformsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Platform — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminPlatformsPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "platforms")) return <AccessDenied />;
  const platforms = await getAllPlatforms();

  return <PlatformsManager platforms={platforms} />;
}
