import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

// Privilege adalah model global (tidak per-tenant) — lihat model Privilege di
// prisma/schema.prisma, tidak ada organizationId sama sekali.
const ORDER_COLUMNS: (keyof Prisma.PrivilegeOrderByWithRelationInput | null)[] = [
  "label",
  "key",
  null, // _count.roles
  null, // aksi
];

export async function GET(request: NextRequest) {
  try {
    await requirePrivilege("privileges");
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { draw, start, length, searchValue, orderColumnIndex, orderDir } = parseDataTableQuery(request);

  const where: Prisma.PrivilegeWhereInput = searchValue
    ? { OR: [{ label: { contains: searchValue } }, { key: { contains: searchValue } }] }
    : {};

  let orderBy: Prisma.PrivilegeOrderByWithRelationInput = { sortOrder: "asc" };
  if (orderColumnIndex === 2) orderBy = { roles: { _count: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, data] = await Promise.all([
    prisma.privilege.count(),
    prisma.privilege.count({ where }),
    prisma.privilege.findMany({
      where,
      orderBy,
      skip: start,
      take: takeFromLength(length),
      select: {
        id: true,
        key: true,
        label: true,
        _count: { select: { roles: true } },
      },
    }),
  ]);

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
