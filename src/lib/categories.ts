import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slugify";

/** Semua kategori tenant ini, dikelompokkan per merek — dipakai form Produk (pilih merek dulu, opsi kategori mengikuti). */
export function getCategoryOptionsByBrand() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, brandId: true },
  });
}

/** Kategori merek yang benar-benar punya produk — dipakai untuk filter di landing page publik. */
export async function getBrandCategoriesWithProducts(
  brandId: string
): Promise<{ name: string; slug: string }[]> {
  const categories = await prisma.category.findMany({
    where: { brandId, products: { some: {} } },
    orderBy: { sortOrder: "asc" },
    select: { name: true, slug: true },
  });
  return categories;
}

/**
 * Kategori tidak dikelola manual — cuma muncul otomatis dari nama yang diketik admin
 * di form produk. Dicari dulu (case-insensitive lewat collation MySQL default), kalau
 * belum ada baru dibuat, mewarisi tema warna merek induknya.
 */
export async function findOrCreateCategory(params: {
  organizationId: string;
  brandId: string;
  name: string;
}) {
  const { organizationId, brandId, name } = params;

  const existing = await prisma.category.findFirst({ where: { brandId, name } });
  if (existing) return existing;

  const brand = await prisma.brand.findUniqueOrThrow({
    where: { id: brandId },
    select: { themeKey: true },
  });

  const base = slugify(name) || "kategori";
  let slug = base;
  let suffix = 2;
  while (await prisma.category.findFirst({ where: { brandId, slug }, select: { id: true } })) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  const maxOrder = await prisma.category.aggregate({ where: { brandId }, _max: { sortOrder: true } });

  return prisma.category.create({
    data: {
      organizationId,
      brandId,
      name,
      slug,
      themeKey: brand.themeKey,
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
