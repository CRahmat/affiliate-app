"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege, getCurrentAdmin } from "@/lib/session";
import { hashPassword } from "@/lib/auth";
import { userFormDataToInput, userCreateSchema, userUpdateSchema, flattenZodError } from "@/lib/validation";

export type UserFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function createUserAction(
  _prevState: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  const admin = await requirePrivilege("users");

  const parsed = userCreateSchema.safeParse(userFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  try {
    await prisma.adminUser.create({
      data: {
        organizationId: admin.organizationId,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        roleId: parsed.data.roleId,
        passwordHash,
      },
    });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { email: "Email sudah digunakan." } };
    }
    throw err;
  }

  revalidatePath("/admin/users");
  return { success: true };
}

export async function updateUserAction(
  _prevState: UserFormState,
  formData: FormData
): Promise<UserFormState> {
  await requirePrivilege("users");

  const id = (formData.get("id") ?? "").toString();
  if (!id) return { formError: "ID pengguna tidak ditemukan." };

  const parsed = userUpdateSchema.safeParse(userFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const data: Prisma.AdminUserUpdateInput = {
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    role: { connect: { id: parsed.data.roleId } },
  };
  if (parsed.data.password) {
    data.passwordHash = await hashPassword(parsed.data.password);
  }

  try {
    await prisma.adminUser.update({ where: { id }, data });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return { fieldErrors: { email: "Email sudah digunakan." } };
    }
    throw err;
  }

  revalidatePath("/admin/users");
  return { success: true };
}

export async function deleteUserAction(formData: FormData): Promise<{ error?: string } | void> {
  await requirePrivilege("users");
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  const current = await getCurrentAdmin();
  if (current?.id === id) {
    return { error: "Tidak bisa menghapus akun yang sedang login." };
  }

  const total = await prisma.adminUser.count({ where: { organizationId: current?.organizationId } });
  if (total <= 1) {
    return { error: "Minimal harus ada 1 pengguna admin." };
  }

  await prisma.adminUser.delete({ where: { id } });
  revalidatePath("/admin/users");
}
