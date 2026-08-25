"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import {
  pageFormDataToInput,
  pageSchema,
  pageContentBlocksSchema,
  flattenZodError,
} from "@/lib/validation";
import { slugify } from "@/lib/slugify";
import { isCategoryThemeKey } from "@/lib/categoryThemes";

export type PageFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueSlug(name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "halaman";
  let slug = base;
  let suffix = 2;
  while (
    await prisma.page.findFirst({
      where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createPageAction(
  _prevState: PageFormState,
  formData: FormData
): Promise<PageFormState> {
  const admin = await requirePrivilege("pages");

  const parsed = pageSchema.safeParse(pageFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }
  if (!(await isCategoryThemeKey(parsed.data.themeKey))) {
    return { fieldErrors: { themeKey: "Tema tidak ditemukan." } };
  }

  const slug = await uniqueSlug(parsed.data.name);
  const maxOrder = await prisma.page.aggregate({ _max: { sortOrder: true } });
  await prisma.page.create({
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
  revalidatePath("/halaman");
  revalidatePath("/admin/pages");
  return { success: true };
}

export async function updatePageAction(
  _prevState: PageFormState,
  formData: FormData
): Promise<PageFormState> {
  await requirePrivilege("pages");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID halaman tidak ditemukan." };

  const parsed = pageSchema.safeParse(pageFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }
  if (!(await isCategoryThemeKey(parsed.data.themeKey))) {
    return { fieldErrors: { themeKey: "Tema tidak ditemukan." } };
  }

  const existing = await prisma.page.findUnique({ where: { id }, select: { slug: true } });
  const slug = await uniqueSlug(parsed.data.name, id);
  await prisma.page.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug,
      logoUrl: parsed.data.logoUrl,
      themeKey: parsed.data.themeKey,
    },
  });

  revalidatePath("/");
  revalidatePath("/halaman");
  if (existing) revalidatePath(`/halaman/${existing.slug}`);
  revalidatePath(`/halaman/${slug}`);
  revalidatePath("/admin/pages");
  return { success: true };
}

export async function deletePageAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePrivilege("pages");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  let slug: string | undefined;
  try {
    const deleted = await prisma.page.delete({ where: { id }, select: { slug: true } });
    slug = deleted.slug;
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return { error: "Halaman masih dipakai oleh produk. Lepaskan dari produk terlebih dahulu." };
    }
    throw err;
  }

  revalidatePath("/");
  revalidatePath("/halaman");
  if (slug) revalidatePath(`/halaman/${slug}`);
  revalidatePath("/admin/pages");
}

export async function reorderPagesAction(orderedIds: string[]): Promise<void> {
  await requirePrivilege("pages");

  await prisma.$transaction(
    orderedIds.map((id, index) => prisma.page.update({ where: { id }, data: { sortOrder: index } }))
  );

  revalidatePath("/");
  revalidatePath("/admin/pages");
}

export type SaveBlocksState = { error?: string; success?: boolean };

export async function savePageBlocksAction(
  pageId: string,
  blocksJson: string
): Promise<SaveBlocksState> {
  await requirePrivilege("pages");

  let raw: unknown;
  try {
    raw = JSON.parse(blocksJson);
  } catch {
    return { error: "Data blok tidak valid." };
  }

  const parsed = pageContentBlocksSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Ada isian blok yang tidak valid: " + parsed.error.issues[0]?.message };
  }

  const customComponentIds = [
    ...new Set(parsed.data.filter((b) => b.type === "custom").map((b) => b.componentId)),
  ];
  if (customComponentIds.length > 0) {
    const found = await prisma.component.findMany({
      where: { id: { in: customComponentIds }, sourceType: "CUSTOM", IsDeleted: false },
      select: { id: true },
    });
    if (found.length !== customComponentIds.length) {
      return { error: "Ada komponen custom yang sudah tidak ada di katalog." };
    }
  }

  const page = await prisma.page.update({
    where: { id: pageId },
    data: { blocks: parsed.data },
    select: { slug: true },
  });

  revalidatePath("/");
  revalidatePath(`/halaman/${page.slug}`);
  revalidatePath(`/admin/pages/${pageId}/builder`);
  return { success: true };
}
