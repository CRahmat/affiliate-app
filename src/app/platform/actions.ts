"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  sessionCookieOptions,
  PLATFORM_SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { platformLoginSchema, flattenZodError } from "@/lib/validation";

export type PlatformLoginState = { error?: string };

export async function platformLoginAction(
  _prevState: PlatformLoginState,
  formData: FormData
): Promise<PlatformLoginState> {
  const parsed = platformLoginSchema.safeParse({
    email: (formData.get("email") ?? "").toString(),
    password: (formData.get("password") ?? "").toString(),
  });

  if (!parsed.success) {
    const errors = flattenZodError(parsed.error);
    return { error: Object.values(errors)[0] ?? "Data tidak valid." };
  }

  const { email, password } = parsed.data;
  const admin = await prisma.platformAdmin.findUnique({ where: { email: email.toLowerCase() } });

  if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
    return { error: "Email atau password salah." };
  }

  const token = await createSessionToken(admin.id);
  const cookieStore = await cookies();
  cookieStore.set(PLATFORM_SESSION_COOKIE_NAME, token, sessionCookieOptions);

  const next = (formData.get("next") ?? "").toString();
  const safeNext = next.startsWith("/platform") ? next : "/platform/organizations";
  redirect(safeNext);
}

export async function platformLogoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(PLATFORM_SESSION_COOKIE_NAME);
  redirect("/platform/login");
}
