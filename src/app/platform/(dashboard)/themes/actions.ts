"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { themeFormDataToInput, themeSchema, themeBlocksSchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";

export type ThemeFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueKey(label: string, ignoreId?: string): Promise<string> {
  const base = slugify(label) || "tema";
  let key = base;
  let suffix = 2;
  while (
    await prisma.theme.findFirst({
      where: { key, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    key = `${base}-${suffix}`;
    suffix += 1;
  }
  return key;
}

export async function createThemeAction(
  _prevState: ThemeFormState,
  formData: FormData
): Promise<ThemeFormState> {
  await requirePlatformAdmin();

  const parsed = themeSchema.safeParse(themeFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const key = await uniqueKey(parsed.data.label);
  const maxOrder = await prisma.theme.aggregate({ _max: { sortOrder: true } });
  await prisma.theme.create({
    data: {
      key,
      label: parsed.data.label,
      mode: parsed.data.mode,
      accent: parsed.data.accent,
      accentSoft: parsed.data.accentSoft,
      band: parsed.data.band,
      bandText: parsed.data.bandText,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath("/platform/themes");
  return { success: true };
}

export async function updateThemeAction(
  _prevState: ThemeFormState,
  formData: FormData
): Promise<ThemeFormState> {
  await requirePlatformAdmin();

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID tema tidak ditemukan." };

  const parsed = themeSchema.safeParse(themeFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  await prisma.theme.update({
    where: { id },
    data: {
      label: parsed.data.label,
      mode: parsed.data.mode,
      accent: parsed.data.accent,
      accentSoft: parsed.data.accentSoft,
      band: parsed.data.band,
      bandText: parsed.data.bandText,
    },
  });

  revalidatePath("/platform/themes");
  return { success: true };
}

export async function deleteThemeAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePlatformAdmin();
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  try {
    await prisma.theme.delete({ where: { id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return { error: "Tema masih dipakai. Ganti tema pada page/kategori yang memakainya terlebih dahulu." };
    }
    throw err;
  }

  revalidatePath("/platform/themes");
}

export type SaveThemeContentState = { error?: string; success?: boolean };

async function validateCatalogBlockVariant(
  placement: "HEADER" | "FOOTER",
  slugPrefix: string,
  variant: string
): Promise<boolean> {
  const component = await prisma.component.findFirst({
    where: { slug: `${slugPrefix}-${variant}`, placement, status: "ACTIVE", IsDeleted: false },
    select: { id: true },
  });
  return component !== null;
}

export async function saveThemeContentAction(themeId: string, blocksJson: string): Promise<SaveThemeContentState> {
  await requirePlatformAdmin();

  let raw: unknown;
  try {
    raw = JSON.parse(blocksJson);
  } catch {
    return { error: "Data section tidak valid." };
  }

  const parsed = themeBlocksSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: "Ada isian section yang tidak valid: " + parsed.error.issues[0]?.message };
  }

  const headerBlock = parsed.data.find((b) => b.type === "header");
  if (headerBlock && !(await validateCatalogBlockVariant("HEADER", "header", headerBlock.variant))) {
    return { error: "Komponen header tidak valid." };
  }

  const footerBlock = parsed.data.find((b) => b.type === "footer");
  if (footerBlock && !(await validateCatalogBlockVariant("FOOTER", "footer", footerBlock.variant))) {
    return { error: "Komponen footer tidak valid." };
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

  const theme = await prisma.theme.update({
    where: { id: themeId },
    data: { blocks: parsed.data },
    select: { key: true },
  });

  const affectedPages = await prisma.page.findMany({
    where: { themeKey: theme.key, IsDeleted: false },
    select: { slug: true },
  });
  for (const page of affectedPages) revalidatePath(`/halaman/${page.slug}`);

  revalidatePath(`/platform/themes/${themeId}/builder`);
  revalidatePath("/platform/themes");
  return { success: true };
}

export async function reorderThemesAction(orderedIds: string[]): Promise<void> {
  await requirePlatformAdmin();

  await prisma.$transaction(
    orderedIds.map((id, index) => prisma.theme.update({ where: { id }, data: { sortOrder: index } }))
  );

  revalidatePath("/platform/themes");
}
