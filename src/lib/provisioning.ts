import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";

/**
 * Membuat 1 tenant baru secara utuh dalam 1 transaksi: Organization, Domain (kalau
 * diisi), Role "Super Admin" (semua Privilege yang ada), dan AdminUser pertamanya.
 * Dipakai oleh Platform Admin CMS supaya tidak ada lagi proses manual (seed/Prisma
 * Studio) untuk onboarding tenant baru.
 */
export async function provisionOrganization(params: {
  name: string;
  domain?: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
}) {
  const { name, domain, adminName, adminEmail, adminPassword } = params;

  return prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({ data: { name } });

    if (domain) {
      await tx.domain.create({ data: { hostname: domain, organizationId: org.id } });
    }

    const allPrivileges = await tx.privilege.findMany();
    const role = await tx.role.create({
      data: {
        organizationId: org.id,
        name: "Super Admin",
        slug: "super-admin",
        description: "Akses penuh ke seluruh menu CMS.",
        sortOrder: 0,
        privileges: { create: allPrivileges.map((p) => ({ privilegeId: p.id })) },
      },
    });

    const passwordHash = await hashPassword(adminPassword);
    await tx.adminUser.create({
      data: {
        organizationId: org.id,
        name: adminName,
        email: adminEmail,
        roleId: role.id,
        passwordHash,
      },
    });

    return org;
  });
}
