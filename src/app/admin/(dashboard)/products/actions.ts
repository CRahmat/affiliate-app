"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { productFormDataToInput, productSchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";
import { getDominantColor } from "@/lib/dominantColor";
import { findOrCreateCategory, deleteCategoryIfUnused } from "@/lib/categories";

export type ProductFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueSlug(name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "produk";
  let slug = base;
  let suffix = 2;
  while (
    await prisma.product.findFirst({
      where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const admin = await requirePrivilege("products");

  const parsed = productSchema.safeParse(productFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const { images, platformLinks, categoryName, ...data } = parsed.data;
  const category = await findOrCreateCategory({
    organizationId: admin.organizationId,
    brandId: data.brandId,
    name: categoryName,
  });
  const slug = await uniqueSlug(data.name);
  const maxOrder = await prisma.product.aggregate({ _max: { sortOrder: true } });
  const dominantColor = await getDominantColor(data.imageUrl);
  await prisma.product.create({
    data: {
      organizationId: admin.organizationId,
      ...data,
      categoryId: category.id,
      slug,
      dominantColor,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      images: { create: images.map((url, index) => ({ url, sortOrder: index })) },
      platformLinks: {
        create: platformLinks.map((pl, index) => ({ ...pl, sortOrder: index })),
      },
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function updateProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const admin = await requirePrivilege("products");

  const id = (formData.get("id") ?? "").toString();
  if (!id) {
    return { formError: "ID produk tidak ditemukan." };
  }

  const parsed = productSchema.safeParse(productFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const { images, platformLinks, categoryName, ...data } = parsed.data;
  const existing = await prisma.product.findUnique({
    where: { id },
    select: { imageUrl: true, dominantColor: true, categoryId: true },
  });
  const category = await findOrCreateCategory({
    organizationId: admin.organizationId,
    brandId: data.brandId,
    name: categoryName,
  });
  const slug = await uniqueSlug(data.name, id);
  const dominantColor =
    existing && existing.imageUrl === data.imageUrl && existing.dominantColor
      ? existing.dominantColor
      : await getDominantColor(data.imageUrl);
  await prisma.product.update({
    where: { id },
    data: {
      ...data,
      categoryId: category.id,
      slug,
      dominantColor,
      images: {
        deleteMany: {},
        create: images.map((url, index) => ({ url, sortOrder: index })),
      },
      platformLinks: {
        deleteMany: {},
        create: platformLinks.map((pl, index) => ({ ...pl, sortOrder: index })),
      },
    },
  });

  if (existing && existing.categoryId !== category.id) {
    await deleteCategoryIfUnused(existing.categoryId);
  }

  revalidatePath("/");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requirePrivilege("products");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  const existing = await prisma.product.findUnique({ where: { id }, select: { categoryId: true } });

  await prisma.product.delete({ where: { id } });

  if (existing) await deleteCategoryIfUnused(existing.categoryId);

  revalidatePath("/");
  revalidatePath("/admin/products");
}

export async function reorderProductsAction(orderedIds: string[]): Promise<void> {
  await requirePrivilege("products");

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.product.update({ where: { id }, data: { sortOrder: index } })
    )
  );

  revalidatePath("/");
  revalidatePath("/admin/products");
}
