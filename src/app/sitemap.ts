import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, products] = await Promise.all([
    prisma.page.findMany({
      where: { products: { some: {} } },
      select: { slug: true, DateUp: true },
    }),
    prisma.product.findMany({ select: { slug: true, DateUp: true } }),
  ]);

  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/halaman`, changeFrequency: "weekly", priority: 0.9 },
    ...pages.map((b) => ({
      url: `${SITE_URL}/halaman/${b.slug}`,
      lastModified: b.DateUp,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: `${SITE_URL}/produk/${p.slug}`,
      lastModified: p.DateUp,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
