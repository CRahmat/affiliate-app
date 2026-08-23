"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import {
  brandFormDataToInput,
  brandSchema,
  brandContentBlocksSchema,
  flattenZodError,
} from "@/lib/validation";
import { slugify } from "@/lib/slugify";
import { isCategoryThemeKey } from "@/lib/categoryThemes";

export type BrandFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueSlug(name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "halaman";
  let slug = base;
  let suffix = 2;
  while (
    await prisma.brand.findFirst({
      where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createBrandAction(
  _prevState: BrandFormState,
  formData: FormData
): Promise<BrandFormState> {
  const admin = await requirePrivilege("brands");

  const parsed = brandSchema.safeParse(brandFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }
  if (!(await isCategoryThemeKey(parsed.data.themeKey))) {
    return { fieldErrors: { themeKey: "Tema tidak ditemukan." } };
  }

  const slug = await uniqueSlug(parsed.data.name);
  const maxOrder = await prisma.brand.aggregate({ _max: { sortOrder: true } });
  await prisma.brand.create({
    data: {
      organizationId: admin.organizationId,
      name: parsed.data.name,
      slug,
      logoUrl: parsed.data.logoUrl,
      themeKey: parsed.data.themeKey,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages");
  return { success: true };
}

export async function updateBrandAction(
  _prevState: BrandFormState,
  formData: FormData
): Promise<BrandFormState> {
  await requirePrivilege("brands");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID halaman tidak ditemukan." };

  const parsed = brandSchema.safeParse(brandFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }
  if (!(await isCategoryThemeKey(parsed.data.themeKey))) {
    return { fieldErrors: { themeKey: "Tema tidak ditemukan." } };
  }

  const slug = await uniqueSlug(parsed.data.name, id);
  await prisma.brand.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug,
      logoUrl: parsed.data.logoUrl,
      themeKey: parsed.data.themeKey,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/pages");
  return { success: true };
}

export async function deleteBrandAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePrivilege("brands");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  try {
    await prisma.brand.delete({ where: { id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return { error: "Halaman masih dipakai oleh produk. Lepaskan dari produk terlebih dahulu." };
    }
    throw err;
  }

  revalidatePath("/");
  revalidatePath("/admin/pages");
}

export async function reorderBrandsAction(orderedIds: string[]): Promise<void> {
  await requirePrivilege("brands");

  await prisma.$transaction(
    orderedIds.map((id, index) => prisma.brand.update({ where: { id }, data: { sortOrder: index } }))
  );

  revalidatePath("/");
  revalidatePath("/admin/pages");
}

export type SaveBlocksState = { error?: string; success?: boolean };

export async function saveBrandBlocksAction(
  brandId: string,
  blocksJson: string
): Promise<SaveBlocksState> {
  await requirePrivilege("brands");

  let raw: unknown;
  try {
    raw = JSON.parse(blocksJson);
  } catch {
    return { error: "Data blok tidak valid." };
  }

  const parsed = brandContentBlocksSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Ada isian blok yang tidak valid: " + parsed.error.issues[0]?.message };
  }

  await prisma.brand.update({ where: { id: brandId }, data: { blocks: parsed.data } });

  revalidatePath("/");
  revalidatePath(`/admin/pages/${brandId}/builder`);
  return { success: true };
}
