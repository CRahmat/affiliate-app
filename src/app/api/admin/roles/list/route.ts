import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

// Role sengaja tidak ada di AUTO_SCOPED_MODELS (lihat komentar di src/lib/prisma.ts)
// jadi organizationId difilter manual di sini, sama seperti getAllRoles() lama.
const ORDER_COLUMNS: (keyof Prisma.RoleOrderByWithRelationInput | null)[] = [
  "name",
  null, // menu diaktifkan (tidak searchable/orderable)
  null, // _count.users
  null, // aksi
];

export async function GET(request: NextRequest) {
  let organizationId: string;
  try {
    const admin = await requirePrivilege("roles");
    organizationId = admin.organizationId;
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { draw, start, length, searchValue, orderColumnIndex, orderDir } = parseDataTableQuery(request);

  const where: Prisma.RoleWhereInput = {
    organizationId,
    ...(searchValue ? { name: { contains: searchValue } } : {}),
  };

  let orderBy: Prisma.RoleOrderByWithRelationInput = { sortOrder: "asc" };
  if (orderColumnIndex === 2) orderBy = { users: { _count: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, data] = await Promise.all([
    prisma.role.count({ where: { organizationId } }),
    prisma.role.count({ where }),
    prisma.role.findMany({
      where,
      orderBy,
      skip: start,
      take: takeFromLength(length),
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: { select: { users: true } },
        privileges: { select: { privilege: { select: { id: true, key: true, label: true } } } },
      },
    }),
  ]);

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
