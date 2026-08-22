import { cookies } from "next/headers";
import { PLATFORM_SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type CurrentPlatformAdmin = {
  id: string;
  name: string;
  email: string;
};

export async function getCurrentPlatformAdminId(): Promise<string | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(PLATFORM_SESSION_COOKIE_NAME)?.value);
}

export async function getCurrentPlatformAdmin(): Promise<CurrentPlatformAdmin | null> {
  const id = await getCurrentPlatformAdminId();
  if (!id) return null;

  return prisma.platformAdmin.findUnique({
    where: { id },
    select: { id: true, name: true, email: true },
  });
}

export async function requirePlatformAdmin(): Promise<CurrentPlatformAdmin> {
  const admin = await getCurrentPlatformAdmin();
  if (!admin) {
    throw new Error("Unauthorized");
  }
  return admin;
}
