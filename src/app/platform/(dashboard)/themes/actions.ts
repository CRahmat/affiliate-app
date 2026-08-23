"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { themeFormDataToInput, themeSchema, themeBlocksSchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";
import { isHeaderVariantKey } from "@/lib/headerVariants";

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

export async function saveThemeContentAction(
  themeId: string,
  headerVariant: string,
  blocksJson: string
): Promise<SaveThemeContentState> {
  await requirePlatformAdmin();

  if (!isHeaderVariantKey(headerVariant)) {
    return { error: "Komponen header tidak valid." };
  }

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

  await prisma.theme.update({
    where: { id: themeId },
    data: { headerVariant, blocks: parsed.data },
  });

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
