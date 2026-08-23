"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { componentFormDataToInput, componentSchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";

export type ComponentFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueSlug(name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "komponen";
  let slug = base;
  let suffix = 2;
  while (
    await prisma.component.findFirst({
      where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createComponentAction(
  _prevState: ComponentFormState,
  formData: FormData
): Promise<ComponentFormState> {
  await requirePlatformAdmin();

  const parsed = componentSchema.safeParse(componentFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueSlug(parsed.data.name);
  const maxOrder = await prisma.component.aggregate({ _max: { sortOrder: true } });
  await prisma.component.create({
    data: {
      name: parsed.data.name,
      slug,
      category: parsed.data.category,
      placement: parsed.data.placement,
      description: parsed.data.description,
      thumbnailUrl: parsed.data.thumbnailUrl,
      status: parsed.data.status,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath("/platform/components");
  return { success: true };
}

export async function updateComponentAction(
  _prevState: ComponentFormState,
  formData: FormData
): Promise<ComponentFormState> {
  await requirePlatformAdmin();

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID komponen tidak ditemukan." };

  const parsed = componentSchema.safeParse(componentFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  await prisma.component.update({
    where: { id },
    data: {
      name: parsed.data.name,
      category: parsed.data.category,
      placement: parsed.data.placement,
      description: parsed.data.description,
      thumbnailUrl: parsed.data.thumbnailUrl,
      status: parsed.data.status,
    },
  });

  revalidatePath("/platform/components");
  return { success: true };
}

export async function deleteComponentAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePlatformAdmin();
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  try {
    await prisma.component.delete({ where: { id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
      return { error: "Komponen tidak ditemukan." };
    }
    throw err;
  }

  revalidatePath("/platform/components");
}

export async function reorderComponentsAction(orderedIds: string[]): Promise<void> {
  await requirePlatformAdmin();

  await prisma.$transaction(
    orderedIds.map((id, index) => prisma.component.update({ where: { id }, data: { sortOrder: index } }))
  );

  revalidatePath("/platform/components");
}
