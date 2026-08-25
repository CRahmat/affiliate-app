import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

/** Semua kategori tenant ini, dikelompokkan per page — dipakai form Produk (pilih page dulu, opsi kategori mengikuti). */
export function getCategoryOptionsByPage() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, pageId: true },
  });
}

/** Kategori page yang benar-benar punya produk — dipakai untuk filter di landing page publik. */
export async function getPageCategoriesWithProducts(
  pageId: string
): Promise<{ name: string; slug: string }[]> {
  const categories = await prisma.category.findMany({
    where: { pageId, products: { some: {} } },
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true },
  });
  return categories;
}

/**
 * Kategori tidak dikelola manual — cuma muncul otomatis dari nama yang diketik admin
 * di form produk. Dicari dulu (case-insensitive lewat collation MySQL default), kalau
 * belum ada baru dibuat, mewarisi tema warna page induknya.
 */
export async function findOrCreateCategory(params: {
  organizationId: string;
  pageId: string;
  name: string;
}) {
  const { organizationId, pageId, name } = params;

  const existing = await prisma.category.findFirst({ where: { pageId, name } });
  if (existing) return existing;

  const page = await prisma.page.findUniqueOrThrow({
    where: { id: pageId },
    select: { themeKey: true },
  });

  const base = slugify(name) || "kategori";
  let slug = base;
  let suffix = 2;
  while (await prisma.category.findFirst({ where: { pageId, slug }, select: { id: true } })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  const maxOrder = await prisma.category.aggregate({ where: { pageId }, _max: { sortOrder: true } });

  return prisma.category.create({
    data: {
      organizationId,
      pageId,
      name,
      slug,
      themeKey: page.themeKey,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });
}

/** Dipanggil setelah produk pindah/hapus kategori — kategori yang sudah tidak dipakai produk manapun ikut hilang. */
export async function deleteCategoryIfUnused(categoryId: string): Promise<void> {
  const count = await prisma.product.count({ where: { categoryId } });
  if (count === 0) {
    await prisma.category.delete({ where: { id: categoryId } }).catch(() => {});
  }
}
