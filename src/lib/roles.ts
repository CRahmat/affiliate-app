import { prisma } from "@/lib/prisma";

export function getAllRoles(organizationId: string) {
  return prisma.role.findMany({
    where: { organizationId },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      _count: { select: { users: true } },
      privileges: { select: { privilege: { select: { id: true, key: true, label: true } } } },
    },
  });
}

export function getRoleOptions(organizationId: string) {
  return prisma.role.findMany({
    where: { organizationId },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });
}
