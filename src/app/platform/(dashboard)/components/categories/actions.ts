"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { componentCategoryFormDataToInput, componentCategorySchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";
import { SECTION_CATEGORIES } from "@/lib/pageBlocks";

export type ComponentCategoryActionResult =
  | { success: true; category: { id: string; key: string; label: string } }
  | { error: string; fieldErrors?: Record<string, string> };

const RESERVED_SECTION_CATEGORY_KEYS = new Set<string>(SECTION_CATEGORIES.map((c) => c.key));

/** Key kategori custom tidak boleh bentrok dengan `SECTION_CATEGORIES` bawaan (hero/konten/produk/
 * sosial/cta) di `pageBlocks.ts` — kalau dibiarkan, dua badge kategori berlabel sama ("Hero" vs
 * "Hero") muncul dobel di popup "Tambah Section" dan filter-nya jadi ambigu, karena keduanya
 * cocok dengan key yang sama persis. */
async function uniqueCategoryKey(label: string): Promise<string> {
  const base = slugify(label) || "kategori";
  let key = base;
  let suffix = 2;
  while (
    RESERVED_SECTION_CATEGORY_KEYS.has(key) ||
    (await prisma.componentCategory.findUnique({ where: { key }, select: { id: true } }))
  ) {
    key = `${base}-${suffix}`;
    suffix += 1;
  }
  return key;
}

export async function createComponentCategoryAction(label: string): Promise<ComponentCategoryActionResult> {
  const admin = await requirePlatformAdmin();

  const formData = new FormData();
  formData.set("label", label);
  const parsedLabel = componentCategorySchema.safeParse(componentCategoryFormDataToInput(formData));
  if (!parsedLabel.success) {
    return { error: "Nama kategori tidak valid.", fieldErrors: flattenZodError(parsedLabel.error) };
  }

  const key = await uniqueCategoryKey(parsedLabel.data.label);
  const maxOrder = await prisma.componentCategory.aggregate({ _max: { sortOrder: true } });
  const category = await prisma.componentCategory.create({
    data: {
      key,
      label: parsedLabel.data.label,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      UserIn: admin.id,
      UserUp: admin.id,
    },
    select: { id: true, key: true, label: true },
  });

  revalidatePath("/platform/components");
  return { success: true, category };
}
