import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { CrossTenantProductsManager } from "@/components/platform/CrossTenantProductsManager";
import { parseHighlights, parseSpecifications } from "@/lib/products";

export const metadata = { title: "Produk — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformProdukPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; org?: string }>;
}) {
  await requirePlatformAdmin();
  const { q, org } = await searchParams;

  const [organizations, rawProducts] = await Promise.all([
    rawPrisma.organization.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    rawPrisma.product.findMany({
      where: {
        ...(org ? { organizationId: org } : {}),
        ...(q ? { name: { contains: q } } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 200,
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
        organization: { select: { id: true, name: true } },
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
  ]);

  const products = rawProducts.map((p) => ({
    ...p,
    highlights: parseHighlights(p.highlights),
    specifications: parseSpecifications(p.specifications),
    images: p.images.map((i) => i.url),
  }));

  return <CrossTenantProductsManager products={products} organizations={organizations} />;
}
