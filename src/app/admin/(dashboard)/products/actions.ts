"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { productFormDataToInput, productSchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";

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
  await requirePrivilege("products");

  const parsed = productSchema.safeParse(productFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const { images, ...data } = parsed.data;
  const slug = await uniqueSlug(data.name);
  const maxOrder = await prisma.product.aggregate({ _max: { sortOrder: true } });
  await prisma.product.create({
    data: {
      ...data,
      slug,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      images: { create: images.map((url, index) => ({ url, sortOrder: index })) },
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
  await requirePrivilege("products");

  const id = (formData.get("id") ?? "").toString();
  if (!id) {
    return { formError: "ID produk tidak ditemukan." };
  }

  const parsed = productSchema.safeParse(productFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const { images, ...data } = parsed.data;
  const slug = await uniqueSlug(data.name, id);
  await prisma.product.update({
    where: { id },
    data: {
      ...data,
      slug,
      images: {
        deleteMany: {},
        create: images.map((url, index) => ({ url, sortOrder: index })),
      },
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/products");
  return { success: true };
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requirePrivilege("products");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  await prisma.product.delete({ where: { id } });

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
