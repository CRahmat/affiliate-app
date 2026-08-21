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
  affiliateUrl: true,
  category: { select: { name: true, slug: true, themeKey: true } },
  platform: { select: { name: true, slug: true, color: true } },
  reviews: { select: { rating: true } },
} as const;

export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  imageUrl: string;
  affiliateUrl: string;
  category: { name: string; slug: string; themeKey: string };
  platform: { name: string; slug: string; color: string };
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
  affiliateUrl: string;
  category: { name: string; slug: string; themeKey: string };
  platform: { name: string; slug: string; color: string };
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
    affiliateUrl: p.affiliateUrl,
    category: p.category,
    platform: p.platform,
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

export async function getCategoriesWithProducts(): Promise<
  { name: string; slug: string; themeKey: string }[]
> {
  return prisma.category.findMany({
    where: { products: { some: {} } },
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true, themeKey: true },
  });
}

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
  q,
  sort,
  page,
}: {
  category?: string;
  platform?: string;
  q?: string;
  sort?: ProductSortKey;
  page: number;
}): Promise<{ items: ProductCardData[]; hasMore: boolean; total: number }> {
  const where = {
    ...(category ? { category: { slug: category } } : {}),
    ...(platform ? { platform: { slug: platform } } : {}),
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
  const product = await prisma.product.findUnique({
    where: { slug },
    select: {
      ...cardSelect,
      categoryId: true,
      description: true,
      highlights: true,
      specifications: true,
      category: { select: { name: true, slug: true, themeKey: true, detailTemplate: true } },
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

// ---------- Showcase homepage helpers ----------

export type ShowcaseCardData = ProductCardData & { description: string | null };

const showcaseCardSelect = { ...cardSelect, description: true } as const;

function toShowcaseCardData(p: RawCard & { description: string | null }): ShowcaseCardData {
  return { ...toCardData(p), description: p.description };
}

export async function getLatestProducts(limit: number): Promise<ShowcaseCardData[]> {
  const items = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    select: showcaseCardSelect,
  });
  return items.map(toShowcaseCardData);
}

export async function getBadgedProducts(limit: number): Promise<ShowcaseCardData[]> {
  const badged = await prisma.product.findMany({
    where: { badge: { not: null } },
    orderBy: { sortOrder: "asc" },
    take: limit,
    select: showcaseCardSelect,
  });

  if (badged.length >= limit) return badged.map(toShowcaseCardData);

  const rest = await prisma.product.findMany({
    where: { id: { notIn: badged.map((p) => p.id) } },
    orderBy: { sortOrder: "asc" },
    take: limit - badged.length,
    select: showcaseCardSelect,
  });

  return [...badged, ...rest].map(toShowcaseCardData);
}

export type CategoryTile = {
  name: string;
  slug: string;
  themeKey: string;
  imageUrl: string;
  productCount: number;
};

/** Kategori beserta 1 foto produk perwakilan. Tanpa `count`, semua kategori dikembalikan. */
export async function getCategoryTiles(count?: number): Promise<CategoryTile[]> {
  const categories = await getCategoriesWithProducts();
  const selected = typeof count === "number" ? categories.slice(0, count) : categories;

  const tiles = await Promise.all(
    selected.map(async (category) => {
      const [product, productCount] = await Promise.all([
        prisma.product.findFirst({
          where: { category: { slug: category.slug } },
          orderBy: { sortOrder: "asc" },
          select: { imageUrl: true },
        }),
        prisma.product.count({ where: { category: { slug: category.slug } } }),
      ]);
      return product ? { ...category, imageUrl: product.imageUrl, productCount } : null;
    })
  );

  return tiles.filter((tile): tile is CategoryTile => tile !== null);
}

export async function getCategoryBySlug(
  slug: string
): Promise<{ name: string; slug: string; themeKey: string } | null> {
  return prisma.category.findUnique({
    where: { slug },
    select: { name: true, slug: true, themeKey: true },
  });
}

const TRENDING_WINDOW_DAYS = 30;

/**
 * Produk paling banyak dilihat pengunjung dalam 30 hari terakhir, dihitung dari
 * data analytics asli (PageView). Kalau datanya kurang dari `limit` (situs baru,
 * belum ada trafik), sisanya dilengkapi dari urutan katalog biasa tanpa duplikat —
 * carousel tidak pernah kosong, tapi tidak pernah menampilkan angka karangan.
 */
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
  const viewed =
    orderedIds.length > 0
      ? await prisma.product.findMany({ where: { id: { in: orderedIds } }, select: cardSelect })
      : [];

  const byId = new Map(viewed.map((p) => [p.id, p]));
  const items = orderedIds.map((id) => byId.get(id)).filter((p): p is RawCard => p !== undefined);

  if (items.length >= limit) return items.map(toCardData);

  const fallback = await prisma.product.findMany({
    where: { id: { notIn: items.map((p) => p.id) } },
    orderBy: { sortOrder: "asc" },
    take: limit - items.length,
    select: cardSelect,
  });

  return [...items, ...fallback].map(toCardData);
}
