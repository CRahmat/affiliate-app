import { prisma } from "@/lib/prisma";
import { getCurrentOrganizationId } from "@/lib/organization";
import type { ProductCardData } from "@/lib/products";

export type StaffMemberData = {
  id: string;
  name: string;
  role: string;
  experienceYears: number | null;
  imageUrl: string;
};

export async function getStaffMembers(limit = 8): Promise<StaffMemberData[]> {
  return prisma.staffMember.findMany({
    orderBy: { sortOrder: "asc" },
    take: limit,
    select: { id: true, name: true, role: true, experienceYears: true, imageUrl: true },
  });
}

export type MilestoneData = { id: string; year: string; title: string; description: string };

export async function getMilestones(limit = 6): Promise<MilestoneData[]> {
  return prisma.milestone.findMany({
    orderBy: { sortOrder: "asc" },
    take: limit,
    select: { id: true, year: true, title: true, description: true },
  });
}

export type ArticleData = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string;
  author: string;
  tag: string;
  publishedAt: Date;
};

export async function getArticles(limit = 3): Promise<ArticleData[]> {
  return prisma.article.findMany({
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      coverImageUrl: true,
      author: true,
      tag: true,
      publishedAt: true,
    },
  });
}

export type BusinessHourRow = { day: string; open: string; close: string; closed: boolean };

const DEFAULT_BUSINESS_HOURS: BusinessHourRow[] = [
  { day: "Senin - Selasa", open: "", close: "", closed: true },
  { day: "Rabu - Kamis", open: "09.00", close: "22.00", closed: false },
  { day: "Jumat", open: "09.00", close: "23.00", closed: false },
  { day: "Sabtu", open: "10.00", close: "23.30", closed: false },
  { day: "Minggu", open: "11.00", close: "21.00", closed: false },
];

export function parseBusinessHours(value: unknown): BusinessHourRow[] {
  if (!Array.isArray(value) || value.length === 0) return DEFAULT_BUSINESS_HOURS;
  const rows = value.filter(
    (v): v is BusinessHourRow =>
      typeof v === "object" &&
      v !== null &&
      "day" in v &&
      "open" in v &&
      "close" in v &&
      "closed" in v
  );
  return rows.length > 0 ? rows : DEFAULT_BUSINESS_HOURS;
}

/** Rata-rata rating asli dari seluruh ulasan produk di organisasi ini (bukan angka fiktif). */
export async function getOverallRating(): Promise<{ average: number; count: number } | null> {
  const organizationId = await getCurrentOrganizationId();
  const agg = await prisma.productReview.aggregate({
    where: { product: { organizationId } },
    _avg: { rating: true },
    _count: { rating: true },
  });

  if (agg._count.rating === 0 || agg._avg.rating === null) return null;
  return { average: agg._avg.rating, count: agg._count.rating };
}

export type MenuCategoryTile = { name: string; slug: string; imageUrl: string | null; count: number };

/** Kategori unik dari daftar produk yang sudah di-fetch — cukup untuk strip kategori
 * lintas-merek tanpa query terpisah (thumbnail = foto produk pertama di kategori itu). */
export function deriveCategoriesFromProducts(products: ProductCardData[]): MenuCategoryTile[] {
  const bySlug = new Map<string, MenuCategoryTile>();
  for (const p of products) {
    const existing = bySlug.get(p.category.slug);
    if (existing) {
      existing.count += 1;
    } else {
      bySlug.set(p.category.slug, {
        name: p.category.name,
        slug: p.category.slug,
        imageUrl: p.imageUrl,
        count: 1,
      });
    }
  }
  return Array.from(bySlug.values());
}
