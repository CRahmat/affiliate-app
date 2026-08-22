"use server";

import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import { getCategoryOptionsByBrand } from "@/lib/categories";
import { getBrandOptions } from "@/lib/brands";

export type ProductFormOptions = {
  categories: { id: string; name: string; brandId: string }[];
  platforms: { id: string; name: string }[];
  brands: { id: string; name: string }[];
};

export async function getProductFormOptionsAction(organizationId: string): Promise<ProductFormOptions> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    async () => {
      const [categories, platforms, brands] = await Promise.all([
        getCategoryOptionsByBrand(),
        prisma.platform.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
        getBrandOptions(),
      ]);
      return { categories, platforms, brands };
    }
  );
}
