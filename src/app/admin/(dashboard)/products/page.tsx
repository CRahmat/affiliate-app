import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { ProductsManager } from "@/components/admin/ProductsManager";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { parseHighlights, parseSpecifications } from "@/lib/products";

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

  const [rawProducts, categories, platforms] = await Promise.all([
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
        affiliateUrl: true,
        categoryId: true,
        platformId: true,
        description: true,
        highlights: true,
        specifications: true,
        category: { select: { name: true } },
        platform: { select: { name: true, color: true } },
        images: { select: { url: true }, orderBy: { sortOrder: "asc" } },
        reviews: {
          select: { id: true, reviewerName: true, rating: true, comment: true, reviewedAt: true },
          orderBy: [{ sortOrder: "asc" }],
        },
      },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.platform.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);

  const products = rawProducts.map((p) => ({
    ...p,
    highlights: parseHighlights(p.highlights),
    specifications: parseSpecifications(p.specifications),
    images: p.images.map((i) => i.url),
  }));

  return <ProductsManager products={products} categories={categories} platforms={platforms} search={search} />;
}
