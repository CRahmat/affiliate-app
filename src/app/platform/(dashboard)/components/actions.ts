"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { componentFormDataToInput, componentSchema, flattenZodError } from "@/lib/validation";
import { uniqueComponentSlug } from "@/lib/componentUpload/uniqueComponentSlug";

export type ComponentFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function createComponentAction(
  _prevState: ComponentFormState,
  formData: FormData
): Promise<ComponentFormState> {
  const admin = await requirePlatformAdmin();

  const parsed = componentSchema.safeParse(componentFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueComponentSlug(parsed.data.name);
  const maxOrder = await prisma.component.aggregate({ _max: { sortOrder: true } });
  await prisma.component.create({
    data: {
      name: parsed.data.name,
      slug,
      categoryId: parsed.data.categoryId,
      placement: parsed.data.placement,
      description: parsed.data.description,
      thumbnailUrl: parsed.data.thumbnailUrl,
      status: parsed.data.status,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      UserIn: admin.id,
      UserUp: admin.id,
    },
  });

  revalidatePath("/platform/components");
  return { success: true };
}

export async function updateComponentAction(
  _prevState: ComponentFormState,
  formData: FormData
): Promise<ComponentFormState> {
  const admin = await requirePlatformAdmin();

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
      categoryId: parsed.data.categoryId,
      placement: parsed.data.placement,
      description: parsed.data.description,
      thumbnailUrl: parsed.data.thumbnailUrl,
      status: parsed.data.status,
      UserUp: admin.id,
    },
  });

  revalidatePath("/platform/components");
  return { success: true };
}

export async function deleteComponentAction(formData: FormData): Promise<{ error?: string } | void> {
  const admin = await requirePlatformAdmin();
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  try {
    // Soft delete (konsisten dengan `IsDeleted` di seluruh model lain) — komponen bisa saja masih
    // direferensikan lewat `componentId` di `Theme.blocks`/`Page.blocks`; hard delete bikin
    // section itu mendadak hilang tanpa jejak di halaman publik begitu di-render ulang.
    await prisma.component.update({
      where: { id },
      data: { IsDeleted: true, UserUp: admin.id },
    });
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
