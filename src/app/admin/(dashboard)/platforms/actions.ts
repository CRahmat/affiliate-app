"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { platformFormDataToInput, platformSchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";

export type PlatformFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueSlug(name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "platform";
  let slug = base;
  let suffix = 2;
  while (
    await prisma.platform.findFirst({
      where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createPlatformAction(
  _prevState: PlatformFormState,
  formData: FormData
): Promise<PlatformFormState> {
  const admin = await requirePrivilege("platforms");

  const parsed = platformSchema.safeParse(platformFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueSlug(parsed.data.name);
  const maxOrder = await prisma.platform.aggregate({ _max: { sortOrder: true } });
  await prisma.platform.create({
    data: {
      organizationId: admin.organizationId,
      name: parsed.data.name,
      color: parsed.data.color,
      slug,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/platforms");
  return { success: true };
}

export async function updatePlatformAction(
  _prevState: PlatformFormState,
  formData: FormData
): Promise<PlatformFormState> {
  await requirePrivilege("platforms");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID platform tidak ditemukan." };

  const parsed = platformSchema.safeParse(platformFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueSlug(parsed.data.name, id);
  await prisma.platform.update({
    where: { id },
    data: { name: parsed.data.name, color: parsed.data.color, slug },
  });

  revalidatePath("/");
  revalidatePath("/admin/platforms");
  return { success: true };
}

export async function deletePlatformAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePrivilege("platforms");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  try {
    await prisma.platform.delete({ where: { id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return { error: "Platform masih dipakai oleh produk. Pindahkan produk terlebih dahulu." };
    }
    throw err;
  }

  revalidatePath("/");
  revalidatePath("/admin/platforms");
}

export async function reorderPlatformsAction(orderedIds: string[]): Promise<void> {
  await requirePrivilege("platforms");

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.platform.update({ where: { id }, data: { sortOrder: index } })
    )
  );

  revalidatePath("/");
  revalidatePath("/admin/platforms");
}
