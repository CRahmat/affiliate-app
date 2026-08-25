import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

const ORDER_COLUMNS: (keyof Prisma.PlatformOrderByWithRelationInput | null)[] = [
  "name",
  "slug",
  null, // organization.name
  null, // productLinks count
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

  const where: Prisma.PlatformWhereInput = {
    ...(organizationId ? { organizationId } : {}),
    ...(searchValue ? { name: { contains: searchValue } } : {}),
  };

  let orderBy: Prisma.PlatformOrderByWithRelationInput = { name: "asc" };
  if (orderColumnIndex === 2) orderBy = { organization: { name: orderDir } };
  else if (orderColumnIndex === 3) orderBy = { productLinks: { _count: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, data] = await Promise.all([
    rawPrisma.platform.count({ where: organizationId ? { organizationId } : {} }),
    rawPrisma.platform.count({ where }),
    rawPrisma.platform.findMany({
      where,
      orderBy,
      skip: start,
      take: takeFromLength(length),
      select: {
        id: true,
        name: true,
        slug: true,
        color: true,
        organization: { select: { id: true, name: true } },
        _count: { select: { productLinks: true } },
      },
    }),
  ]);

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
