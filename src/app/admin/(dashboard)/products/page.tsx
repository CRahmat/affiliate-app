import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { parseHighlights, parseSpecifications } from "@/lib/products";
import { getBrandOptions } from "@/lib/brands";
import { getCategoryOptionsByBrand } from "@/lib/categories";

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
    />
  );
}
