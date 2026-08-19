"use server";

import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/auth";
import { isAdminAuthenticated } from "@/lib/session";
import { productFormDataToInput, productSchema, flattenZodError } from "@/lib/validation";

function safeCompare(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function requireAdmin() {
  if (!(await isAdminAuthenticated())) {
    throw new Error("Unauthorized");
  }
}

export type LoginState = { error?: string };

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const password = (formData.get("password") ?? "").toString();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    return { error: "ADMIN_PASSWORD belum diset di server (.env)." };
  }
  if (!password || !safeCompare(password, adminPassword)) {
    return { error: "Password salah. Coba lagi." };
  }

  const token = await createSessionToken();
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, sessionCookieOptions);

  const next = (formData.get("next") ?? "").toString();
  const safeNext = next.startsWith("/admin") ? next : "/admin";
  redirect(safeNext);
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/admin/login");
}

export type ProductFormState = {
  formError?: string;
  fieldErrors?: Record<string, string>;
};

export async function createProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  await requireAdmin();

  const parsed = productSchema.safeParse(productFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  const maxOrder = await prisma.product.aggregate({ _max: { sortOrder: true } });
  await prisma.product.create({
    data: { ...parsed.data, sortOrder: (maxOrder._max.sortOrder ?? -1) + 1 },
  });

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function updateProductAction(
  _prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  await requireAdmin();

  const id = (formData.get("id") ?? "").toString();
  if (!id) {
    return { formError: "ID produk tidak ditemukan." };
  }

  const parsed = productSchema.safeParse(productFormDataToInput(formData));
  if (!parsed.success) {
    return { fieldErrors: flattenZodError(parsed.error) };
  }

  await prisma.product.update({ where: { id }, data: parsed.data });

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = (formData.get("id") ?? "").toString();
  if (!id) return;

  await prisma.product.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function reorderProductsAction(orderedIds: string[]): Promise<void> {
  await requireAdmin();

  await prisma.$transaction(
    orderedIds.map((id, index) =>
      prisma.product.update({ where: { id }, data: { sortOrder: index } })
    )
  );

  revalidatePath("/");
  revalidatePath("/admin");
}
