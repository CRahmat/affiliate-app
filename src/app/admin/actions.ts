"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  sessionCookieOptions,
  SESSION_COOKIE_NAME,
  IMPERSONATION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema, flattenZodError } from "@/lib/validation";

export type LoginState = { error?: string };

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: (formData.get("email") ?? "").toString(),
    password: (formData.get("password") ?? "").toString(),
  });

  if (!parsed.success) {
    const errors = flattenZodError(parsed.error);
    return { error: Object.values(errors)[0] ?? "Data tidak valid." };
  }

  const { email, password } = parsed.data;
  const user = await prisma.adminUser.findUnique({ where: { email: email.toLowerCase() } });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return { error: "Email atau password salah." };
  }

  await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

  const token = await createSessionToken(user.id);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, sessionCookieOptions);
  cookieStore.delete(IMPERSONATION_COOKIE_NAME);

  const next = (formData.get("next") ?? "").toString();
  const safeNext = next.startsWith("/admin") ? next : "/admin";
  redirect(safeNext);
}

export async function logoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(IMPERSONATION_COOKIE_NAME);
  redirect("/admin/login");
}
