"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { roleFormDataToInput, roleSchema, flattenZodError } from "@/lib/validation";
import { slugify } from "@/lib/slugify";

export type RoleFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

async function uniqueSlug(organizationId: string, name: string, ignoreId?: string): Promise<string> {
  const base = slugify(name) || "role";
  let slug = base;
  let suffix = 2;
  while (
    await prisma.role.findFirst({
      where: { organizationId, slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) },
      select: { id: true },
    })
  ) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}

export async function createRoleAction(
  _prevState: RoleFormState,
  formData: FormData
): Promise<RoleFormState> {
  const admin = await requirePrivilege("roles");

  const parsed = roleSchema.safeParse(roleFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueSlug(admin.organizationId, parsed.data.name);
  const maxOrder = await prisma.role.aggregate({
    where: { organizationId: admin.organizationId },
    _max: { sortOrder: true },
  });

  await prisma.role.create({
    data: {
      organizationId: admin.organizationId,
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
      privileges: {
        create: parsed.data.privilegeIds.map((privilegeId) => ({ privilegeId })),
      },
    },
  });

  revalidatePath("/admin/roles");
  return { success: true };
}

export async function updateRoleAction(
  _prevState: RoleFormState,
  formData: FormData
): Promise<RoleFormState> {
  const admin = await requirePrivilege("roles");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID role tidak ditemukan." };

  const parsed = roleSchema.safeParse(roleFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const slug = await uniqueSlug(admin.organizationId, parsed.data.name, id);

  await prisma.$transaction([
    prisma.role.update({
      where: { id },
      data: { name: parsed.data.name, slug, description: parsed.data.description },
    }),
    prisma.rolePrivilege.deleteMany({ where: { roleId: id } }),
    prisma.rolePrivilege.createMany({
      data: parsed.data.privilegeIds.map((privilegeId) => ({ roleId: id, privilegeId })),
    }),
  ]);

  revalidatePath("/admin/roles");
  return { success: true };
}

export async function deleteRoleAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePrivilege("roles");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  try {
    await prisma.role.delete({ where: { id } });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
      return { error: "Role masih dipakai oleh pengguna. Pindahkan pengguna ke role lain terlebih dahulu." };
    }
    throw err;
  }

  revalidatePath("/admin/roles");
}
