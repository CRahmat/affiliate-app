import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

const ORDER_COLUMNS: (keyof Prisma.PageOrderByWithRelationInput | null)[] = [
  "name",
  null, // organization.name
  null, // products count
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

  const where: Prisma.PageWhereInput = {
    ...(organizationId ? { organizationId } : {}),
    ...(searchValue ? { name: { contains: searchValue } } : {}),
  };

  let orderBy: Prisma.PageOrderByWithRelationInput = { name: "asc" };
  if (orderColumnIndex === 1) orderBy = { organization: { name: orderDir } };
  else if (orderColumnIndex === 2) orderBy = { products: { _count: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, data] = await Promise.all([
    rawPrisma.page.count({ where: organizationId ? { organizationId } : {} }),
    rawPrisma.page.count({ where }),
    rawPrisma.page.findMany({
      where,
      orderBy,
      skip: start,
      take: takeFromLength(length),
      select: {
        id: true,
        name: true,
        slug: true,
        logoUrl: true,
        themeKey: true,
        organization: { select: { id: true, name: true } },
        _count: { select: { products: true } },
      },
    }),
  ]);

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
