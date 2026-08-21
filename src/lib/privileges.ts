import { prisma } from "@/lib/prisma";

export function getAllPrivileges() {
  return prisma.privilege.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      key: true,
      label: true,
      _count: { select: { roles: true } },
    },
  });
}
