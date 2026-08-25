import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

const ORDER_COLUMNS: (keyof Prisma.AdminUserOrderByWithRelationInput | null)[] = [
  "name",
  "email",
  null, // organization.name
  null, // role.name
  "lastLoginAt",
  null, // aksi
];

export async function GET(request: NextRequest) {
  try {
    await requirePlatformAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { draw, start, length, searchValue, orderColumnIndex, orderDir } = parseDataTableQuery(request);
  const organizationId = request.nextUrl.searchParams.get("organizationId") || undefined;

  const where: Prisma.AdminUserWhereInput = {
    ...(organizationId ? { organizationId } : {}),
    ...(searchValue
      ? { OR: [{ name: { contains: searchValue } }, { email: { contains: searchValue } }] }
      : {}),
  };

  let orderBy: Prisma.AdminUserOrderByWithRelationInput = { DateIn: "desc" };
  if (orderColumnIndex === 2) orderBy = { organization: { name: orderDir } };
  else if (orderColumnIndex === 3) orderBy = { role: { name: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, data] = await Promise.all([
    rawPrisma.adminUser.count({ where: organizationId ? { organizationId } : {} }),
    rawPrisma.adminUser.count({ where }),
    rawPrisma.adminUser.findMany({
      where,
      orderBy,
      skip: start,
      take: takeFromLength(length),
      select: {
        id: true,
        name: true,
        email: true,
        lastLoginAt: true,
        role: { select: { id: true, name: true } },
        organization: { select: { id: true, name: true } },
      },
    }),
  ]);

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
