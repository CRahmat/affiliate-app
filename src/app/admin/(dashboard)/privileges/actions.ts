"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { privilegeFormDataToInput, privilegeSchema, flattenZodError } from "@/lib/validation";

export type PrivilegeFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function createPrivilegeAction(
  _prevState: PrivilegeFormState,
  formData: FormData
): Promise<PrivilegeFormState> {
  await requirePrivilege("privileges");

  const parsed = privilegeSchema.safeParse(privilegeFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const maxOrder = await prisma.privilege.aggregate({ _max: { sortOrder: true } });

  try {
    await prisma.privilege.create({
      data: { ...parsed.data, sortOrder: (maxOrder._max.sortOrder ?? -1) + 1 },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { key: "Key sudah dipakai privilege lain." } };
    }
    throw err;
  }

  revalidatePath("/admin/privileges");
  return { success: true };
}

export async function updatePrivilegeAction(
  _prevState: PrivilegeFormState,
  formData: FormData
): Promise<PrivilegeFormState> {
  await requirePrivilege("privileges");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID privilege tidak ditemukan." };

  const parsed = privilegeSchema.safeParse(privilegeFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  try {
    await prisma.privilege.update({ where: { id }, data: parsed.data });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { key: "Key sudah dipakai privilege lain." } };
    }
    throw err;
  }

  revalidatePath("/admin/privileges");
  revalidatePath("/admin/roles");
  return { success: true };
}

export async function deletePrivilegeAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePrivilege("privileges");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  await prisma.privilege.delete({ where: { id } });

  revalidatePath("/admin/privileges");
  revalidatePath("/admin/roles");
}
