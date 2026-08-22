import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { parseHighlights, parseSpecifications } from "@/lib/products";
import { getBrandOptions } from "@/lib/brands";
import { getCategoryOptionsByBrand } from "@/lib/categories";
import {
  platformCreateProductAction,
  platformUpdateProductAction,
  platformDeleteProductAction,
  platformReorderProductsAction,
} from "@/app/platform/(dashboard)/organizations/[id]/products/actions";

export const metadata = { title: "Produk — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "products")) return <AccessDenied />;
  const { search } = await searchParams;

  const override = getPlatformOverrideContext();
  const basePath = override ? `/platform/organizations/${override.organizationId}/products` : "/admin/products";
  const createAction = override ? platformCreateProductAction.bind(null, override.organizationId) : undefined;
  const updateAction = override ? platformUpdateProductAction.bind(null, override.organizationId) : undefined;
  const deleteAction = override ? platformDeleteProductAction.bind(null, override.organizationId) : undefined;
  const reorderAction = override ? platformReorderProductsAction.bind(null, override.organizationId) : undefined;

  const [rawProducts, categories, platforms, brands] = await Promise.all([
    prisma.product.findMany({
      where: search ? { name: { contains: search } } : {},
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        price: true,
        compareAtPrice: true,
        badge: true,
        imageUrl: true,
        categoryId: true,
        brandId: true,
        description: true,
        highlights: true,
        specifications: true,
        category: { select: { name: true } },
        platformLinks: {
          orderBy: { sortOrder: "asc" },
          select: { platformId: true, affiliateUrl: true, platform: { select: { name: true, color: true } } },
        },
        images: { select: { url: true }, orderBy: { sortOrder: "asc" } },
        reviews: {
          select: { id: true, reviewerName: true, rating: true, comment: true, reviewedAt: true },
          orderBy: [{ sortOrder: "asc" }],
        },
      },
    }),
    getCategoryOptionsByBrand(),
    prisma.platform.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    getBrandOptions(),
  ]);

  const products = rawProducts.map((p) => ({
    ...p,
    highlights: parseHighlights(p.highlights),
    specifications: parseSpecifications(p.specifications),
    images: p.images.map((i) => i.url),
  }));

  return (
    <ProductsManager
      products={products}
      categories={categories}
      platforms={platforms}
      brands={brands}
      search={search}
      basePath={basePath}
      createAction={createAction}
      updateAction={updateAction}
      deleteAction={deleteAction}
      reorderAction={reorderAction}
      theme={override ? "platform" : "tenant"}
    />
  );
}
