"use server";

import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import { getCategoryOptionsByPage } from "@/lib/categories";
import { getPageOptions } from "@/lib/pages";

export type ProductFormOptions = {
  categories: { id: string; name: string; pageId: string }[];
  platforms: { id: string; name: string }[];
  pages: { id: string; name: string }[];
};

export async function getProductFormOptionsAction(organizationId: string): Promise<ProductFormOptions> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    async () => {
      const [categories, platforms, pages] = await Promise.all([
        getCategoryOptionsByPage(),
        prisma.platform.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
        getPageOptions(),
      ]);
      return { categories, platforms, pages };
    }
  );
}
