"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { categoryFormDataToInput, categorySchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";

export type CategoryFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueSlug(name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "kategori";
  let slug = base;
  let suffix = 2;
  while (
    await prisma.category.findFirst({
      where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requirePrivilege("categories");

  const parsed = categorySchema.safeParse(categoryFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueSlug(parsed.data.name);
  const maxOrder = await prisma.category.aggregate({ _max: { sortOrder: true } });
  await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      detailTemplate: parsed.data.detailTemplate,
      themeKey: parsed.data.themeKey,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function updateCategoryAction(
  _prevState: CategoryFormState,
  formData: FormData
): Promise<CategoryFormState> {
  await requirePrivilege("categories");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID kategori tidak ditemukan." };

  const parsed = categorySchema.safeParse(categoryFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueSlug(parsed.data.name, id);
  await prisma.category.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug,
      detailTemplate: parsed.data.detailTemplate,
      themeKey: parsed.data.themeKey,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/categories");
  return { success: true };
}

export async function deleteCategoryAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePrivilege("categories");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  try {
    await prisma.category.delete({ where: { id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return { error: "Kategori masih dipakai oleh produk. Pindahkan produk terlebih dahulu." };
    }
    throw err;
  }

  revalidatePath("/");
  revalidatePath("/admin/categories");
}

export async function reorderCategoriesAction(orderedIds: string[]): Promise<void> {
  await requirePrivilege("categories");

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.category.update({ where: { id }, data: { sortOrder: index } })
    )
  );

  revalidatePath("/");
  revalidatePath("/admin/categories");
}
