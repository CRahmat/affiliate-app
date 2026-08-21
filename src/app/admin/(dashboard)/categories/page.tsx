import { getAllCategories } from "@/lib/categories";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Kategori — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "categories")) return <AccessDenied />;
  const categories = await getAllCategories();

  return <CategoriesManager categories={categories} />;
}
