import { prisma } from "@/lib/prisma";
import { getCurrentOrganizationId } from "@/lib/organization";
import { discountPercent as computeDiscountPercent } from "@/lib/format";
import { getThemeAccentMap, DEFAULT_THEME_KEY } from "@/lib/categoryThemes";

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
  category: { name: string; slug: string; themeKey: string; accent: string };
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

function toCardData(p: RawCard, accentByKey: Map<string, string>): ProductCardData {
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
    category: {
      ...p.category,
      accent: accentByKey.get(p.category.themeKey) ?? accentByKey.get(DEFAULT_THEME_KEY) ?? "#558b2f",
    },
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
  category: { name: string; slug: string; themeKey: string; detailTemplate: string; accent: string };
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

  const [items, total, accentByKey] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: cardSelect,
    }),
    prisma.product.count({ where }),
    getThemeAccentMap(),
  ]);

  return {
    items: items.map((p) => toCardData(p, accentByKey)),
    hasMore: page * PAGE_SIZE < total,
    total,
  };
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
  const [product, accentByKey] = await Promise.all([
    prisma.product.findFirst({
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
    }),
    getThemeAccentMap(),
  ]);

  if (!product) return null;

  const ratingCount = product.reviews.length;
  const ratingAverage =
    ratingCount === 0
      ? null
      : product.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount;

  return {
    ...product,
    category: {
      ...product.category,
      accent: accentByKey.get(product.category.themeKey) ?? accentByKey.get(DEFAULT_THEME_KEY) ?? "#558b2f",
    },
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
  const [items, accentByKey] = await Promise.all([
    prisma.product.findMany({
      where: { categoryId, id: { not: excludeId } },
      orderBy: { sortOrder: "asc" },
      take: RELATED_SIZE,
      select: cardSelect,
    }),
    getThemeAccentMap(),
  ]);
  return items.map((p) => toCardData(p, accentByKey));
}

export type FeaturedReview = {
  id: string;
  reviewerName: string;
  rating: number;
  comment: string;
  productName: string;
  productSlug: string;
};

/** Ulasan bintang 5 lintas produk, untuk section testimoni di homepage. */
export async function getFeaturedReviews(limit: number): Promise<FeaturedReview[]> {
  // ProductReview tidak punya organizationId sendiri (tidak ada di AUTO_SCOPED_MODELS
  // di src/lib/prisma.ts) — scope manual lewat relasi produk supaya tidak bocor
  // lintas tenant.
  const organizationId = await getCurrentOrganizationId();

  const reviews = await prisma.productReview.findMany({
    where: { rating: { gte: 5 }, product: { organizationId } },
    orderBy: { reviewedAt: "desc" },
    take: limit,
    select: {
      id: true,
      reviewerName: true,
      rating: true,
      comment: true,
      product: { select: { name: true, slug: true } },
    },
  });

  return reviews.map((r) => ({
    id: r.id,
    reviewerName: r.reviewerName,
    rating: r.rating,
    comment: r.comment,
    productName: r.product.name,
    productSlug: r.product.slug,
  }));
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
  const [items, accentByKey] = await Promise.all([
    prisma.product.findMany({ where: { id: { in: ids } }, select: cardSelect }),
    getThemeAccentMap(),
  ]);
  const byId = new Map(items.map((p) => [p.id, p]));
  return ids
    .map((id) => byId.get(id))
    .filter((p): p is RawCard => p !== undefined)
    .map((p) => toCardData(p, accentByKey));
}

// ---------- Homepage (lintas merek) ----------

const TRENDING_WINDOW_DAYS = 30;

export async function getLatestProducts(limit: number): Promise<ProductCardData[]> {
  const [items, accentByKey] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
      select: cardSelect,
    }),
    getThemeAccentMap(),
  ]);
  return items.map((p) => toCardData(p, accentByKey));
}

export async function getBadgedProducts(limit: number): Promise<ProductCardData[]> {
  const [badged, accentByKey] = await Promise.all([
    prisma.product.findMany({
      where: { badge: { not: null } },
      orderBy: { sortOrder: "asc" },
      take: limit,
      select: cardSelect,
    }),
    getThemeAccentMap(),
  ]);

  if (badged.length >= limit) return badged.map((p) => toCardData(p, accentByKey));

  const rest = await prisma.product.findMany({
    where: { id: { notIn: badged.map((p) => p.id) } },
    orderBy: { sortOrder: "asc" },
    take: limit - badged.length,
    select: cardSelect,
  });

  return [...badged, ...rest].map((p) => toCardData(p, accentByKey));
}

export type DealProductData = ProductCardData & { description: string | null; discountPercent: number };

export async function getDealsOfTheDay(limit: number): Promise<DealProductData[]> {
  const [items, accentByKey] = await Promise.all([
    prisma.product.findMany({
      where: { compareAtPrice: { not: null } },
      orderBy: { sortOrder: "asc" },
      take: limit,
      select: { ...cardSelect, description: true },
    }),
    getThemeAccentMap(),
  ]);

  return items
    .map((p) => {
      const card = toCardData(p, accentByKey);
      const discountPercent = computeDiscountPercent(p.price, p.compareAtPrice) ?? 0;
      return { ...card, description: p.description, discountPercent };
    })
    .filter((p) => p.discountPercent > 0);
}

export async function getMostViewedProducts(limit: number): Promise<ProductCardData[]> {
  const since = new Date(Date.now() - TRENDING_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const viewGroups = await prisma.pageView.groupBy({
    by: ["productId"],
    where: { createdAt: { gte: since }, pageType: "product", productId: { not: null } },
    _count: { _all: true },
    orderBy: { _count: { productId: "desc" } },
    take: limit,
  });

  const orderedIds = viewGroups.map((g) => g.productId as string);
  const [viewed, accentByKey] = await Promise.all([
    orderedIds.length > 0
      ? prisma.product.findMany({ where: { id: { in: orderedIds } }, select: cardSelect })
      : Promise.resolve([]),
    getThemeAccentMap(),
  ]);

  const byId = new Map(viewed.map((p) => [p.id, p]));
  const items = orderedIds.map((id) => byId.get(id)).filter((p): p is RawCard => p !== undefined);

  if (items.length >= limit) return items.map((p) => toCardData(p, accentByKey));

  // Belum cukup data pageview (situs baru) — lengkapi dengan produk terbaru.
  const rest = await prisma.product.findMany({
    where: { id: { notIn: items.map((p) => p.id) } },
    orderBy: { createdAt: "desc" },
    take: limit - items.length,
    select: cardSelect,
  });

  return [...items, ...rest].map((p) => toCardData(p, accentByKey));
}
