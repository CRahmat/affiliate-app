import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const userId = await verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  return userId !== null;
}

export async function getCurrentAdminId(): Promise<string | null> {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

export type CurrentAdmin = {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  role: { id: string; name: string; slug: string };
  privilegeKeys: string[];
};

export async function getCurrentAdmin(): Promise<CurrentAdmin | null> {
  const override = getPlatformOverrideContext();
  if (override) {
    const privileges = await prisma.privilege.findMany({ select: { key: true } });
    return {
      id: `platform-admin:${override.organizationId}`,
      organizationId: override.organizationId,
      name: override.platformAdminName,
      email: override.platformAdminEmail,
      role: { id: "platform", name: "Platform Admin", slug: "platform-admin" },
      privilegeKeys: privileges.map((p) => p.key),
    };
  }

  const userId = await getCurrentAdminId();
  if (!userId) return null;

  const user = await prisma.adminUser.findUnique({
    where: { id: userId },
    select: {
      id: true,
      organizationId: true,
      name: true,
      email: true,
      role: {
        select: {
          id: true,
          name: true,
          slug: true,
          privileges: { select: { privilege: { select: { key: true } } } },
        },
      },
    },
  });
  if (!user) return null;

  return {
    id: user.id,
    organizationId: user.organizationId,
    name: user.name,
    email: user.email,
    role: { id: user.role.id, name: user.role.name, slug: user.role.slug },
    privilegeKeys: user.role.privileges.map((rp) => rp.privilege.key),
  };
}

export async function requireAdmin(): Promise<CurrentAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error("Unauthorized");
  }
  return admin;
}

export function hasPrivilege(admin: CurrentAdmin, key: string): boolean {
  return admin.privilegeKeys.includes(key);
}

export async function requirePrivilege(key: string): Promise<CurrentAdmin> {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, key)) {
    throw new Error(`Forbidden: role "${admin.role.name}" tidak punya akses ke "${key}".`);
  }
  return admin;
}
