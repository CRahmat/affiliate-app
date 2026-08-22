import { prisma } from "@/lib/prisma";

export const PAGE_SIZE = 12;
const RELATED_SIZE = 4;

const cardSelect = {
  id: true,
  slug: true,
  name: true,
  price: true,
  compareAtPrice: true,
  badge: true,
  imageUrl: true,
  dominantColor: true,
  category: { select: { name: true, slug: true, themeKey: true } },
  platformLinks: {
    orderBy: { sortOrder: "asc" },
    select: {
      platformId: true,
      affiliateUrl: true,
      platform: { select: { name: true, slug: true, color: true } },
    },
  },
  reviews: { select: { rating: true } },
} as const;

export type ProductPlatformLinkData = {
  platformId: string;
  affiliateUrl: string;
  name: string;
  slug: string;
  color: string;
};

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  imageUrl: string;
  dominantColor: string | null;
  category: { name: string; slug: string; themeKey: string };
  platforms: ProductPlatformLinkData[];
  ratingAverage: number | null;
  ratingCount: number;
};

type RawCard = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  imageUrl: string;
  dominantColor: string | null;
  category: { name: string; slug: string; themeKey: string };
  platformLinks: {
    platformId: string;
    affiliateUrl: string;
    platform: { name: string; slug: string; color: string };
  }[];
  reviews: { rating: number }[];
};

function toCardData(p: RawCard): ProductCardData {
  const ratingCount = p.reviews.length;
  const ratingAverage =
    ratingCount === 0 ? null : p.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount;

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    badge: p.badge,
    imageUrl: p.imageUrl,
    dominantColor: p.dominantColor,
    category: p.category,
    platforms: p.platformLinks.map((pl) => ({
      platformId: pl.platformId,
      affiliateUrl: pl.affiliateUrl,
      name: pl.platform.name,
      slug: pl.platform.slug,
      color: pl.platform.color,
    })),
    ratingAverage,
    ratingCount,
  };
}

export type ProductSpecification = { label: string; value: string };

export type ProductDetailData = ProductCardData & {
  description: string | null;
  highlights: string[];
  specifications: ProductSpecification[];
  categoryId: string;
  images: { id: string; url: string }[];
  category: { name: string; slug: string; themeKey: string; detailTemplate: string };
  brand: { name: string; slug: string };
  reviews: {
    id: string;
    reviewerName: string;
    rating: number;
    comment: string;
    reviewedAt: Date;
  }[];
  ratingAverage: number | null;
  ratingCount: number;
};

export type ProductSortKey = "terbaru" | "termurah" | "termahal" | "nama";

const SORT_ORDER_BY: Record<ProductSortKey, { createdAt: "desc" } | { price: "asc" | "desc" } | { name: "asc" }> = {
  terbaru: { createdAt: "desc" },
  termurah: { price: "asc" },
  termahal: { price: "desc" },
  nama: { name: "asc" },
};

export async function getProductsPage({
  category,
  platform,
  brand,
  q,
  sort,
  page,
}: {
  category?: string;
  platform?: string;
  brand?: string;
  q?: string;
  sort?: ProductSortKey;
  page: number;
}): Promise<{ items: ProductCardData[]; hasMore: boolean; total: number }> {
  const where = {
    ...(category ? { category: { slug: category } } : {}),
    ...(platform ? { platformLinks: { some: { platform: { slug: platform } } } } : {}),
    ...(brand ? { brand: { slug: brand } } : {}),
    ...(q ? { name: { contains: q } } : {}),
  };
  const orderBy = sort && SORT_ORDER_BY[sort] ? SORT_ORDER_BY[sort] : { sortOrder: "asc" as const };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: cardSelect,
    }),
    prisma.product.count({ where }),
  ]);

  return { items: items.map(toCardData), hasMore: page * PAGE_SIZE < total, total };
}

export function parseHighlights(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string");
}

export function parseSpecifications(value: unknown): ProductSpecification[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (v): v is ProductSpecification =>
      typeof v === "object" && v !== null && "label" in v && "value" in v
  );
}

export async function getProductBySlug(slug: string): Promise<ProductDetailData | null> {
  const product = await prisma.product.findFirst({
    where: { slug },
    select: {
      ...cardSelect,
      categoryId: true,
      description: true,
      highlights: true,
      specifications: true,
      category: { select: { name: true, slug: true, themeKey: true, detailTemplate: true } },
      brand: { select: { name: true, slug: true } },
      images: { orderBy: { sortOrder: "asc" }, select: { id: true, url: true } },
      reviews: {
        orderBy: [{ sortOrder: "asc" }, { reviewedAt: "desc" }],
        select: { id: true, reviewerName: true, rating: true, comment: true, reviewedAt: true },
      },
    },
  });

  if (!product) return null;

  const ratingCount = product.reviews.length;
  const ratingAverage =
    ratingCount === 0
      ? null
      : product.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount;

  return {
    ...product,
    platforms: product.platformLinks.map((pl) => ({
      platformId: pl.platformId,
      affiliateUrl: pl.affiliateUrl,
      name: pl.platform.name,
      slug: pl.platform.slug,
      color: pl.platform.color,
    })),
    highlights: parseHighlights(product.highlights),
    specifications: parseSpecifications(product.specifications),
    ratingAverage,
    ratingCount,
  };
}

export async function getRelatedProducts(
  categoryId: string,
  excludeId: string
): Promise<ProductCardData[]> {
  const items = await prisma.product.findMany({
    where: { categoryId, id: { not: excludeId } },
    orderBy: { sortOrder: "asc" },
    take: RELATED_SIZE,
    select: cardSelect,
  });
  return items.map(toCardData);
}

// ---------- Brand ----------

export type BrandSummary = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  themeKey: string;
  blocks: unknown;
  productCount: number;
};

export async function getBrandBySlug(slug: string): Promise<BrandSummary | null> {
  const brand = await prisma.brand.findFirst({
    where: { slug },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      themeKey: true,
      blocks: true,
      _count: { select: { products: true } },
    },
  });

  if (!brand) return null;
  const { _count, ...rest } = brand;
  return { ...rest, productCount: _count.products };
}

export async function getBrandsWithProducts(): Promise<
  { name: string; slug: string; logoUrl: string | null; themeKey: string; productCount: number }[]
> {
  const brands = await prisma.brand.findMany({
    where: { products: { some: {} } },
    orderBy: { sortOrder: "asc" },
    select: {
      name: true,
      slug: true,
      logoUrl: true,
      themeKey: true,
      _count: { select: { products: true } },
    },
  });

  return brands.map(({ _count, ...rest }) => ({ ...rest, productCount: _count.products }));
}

/** Ambil produk berdasarkan daftar id, urutannya mengikuti `ids` (untuk block "Produk Unggulan"). */
export async function getProductsByIds(ids: string[]): Promise<ProductCardData[]> {
  if (ids.length === 0) return [];
  const items = await prisma.product.findMany({ where: { id: { in: ids } }, select: cardSelect });
  const byId = new Map(items.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter((p): p is RawCard => p !== undefined).map(toCardData);
}
