import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { reconcileSubscriptionStatus } from "@/lib/subscriptionServer";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

const ORDER_COLUMNS: (keyof Prisma.OrganizationOrderByWithRelationInput | null)[] = [
  "name",
  "subscriptionStatus",
  "subscriptionExpiresAt",
  null, // domains count
  null, // adminUsers count
  null, // products count
  "DateIn",
  null, // aksi
];

export async function GET(request: NextRequest) {
  try {
    await requirePlatformAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { draw, start, length, searchValue, orderColumnIndex, orderDir } = parseDataTableQuery(request);

  const where: Prisma.OrganizationWhereInput = searchValue ? { name: { contains: searchValue } } : {};

  let orderBy: Prisma.OrganizationOrderByWithRelationInput = { DateIn: "desc" };
  if (orderColumnIndex === 3) orderBy = { domains: { _count: orderDir } };
  else if (orderColumnIndex === 4) orderBy = { adminUsers: { _count: orderDir } };
  else if (orderColumnIndex === 5) orderBy = { products: { _count: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, organizations] = await Promise.all([
    prisma.organization.count(),
    prisma.organization.count({ where }),
    prisma.organization.findMany({
      where,
      orderBy,
      skip: start,
      take: takeFromLength(length),
      select: {
        id: true,
        name: true,
        DateIn: true,
        subscriptionStatus: true,
        subscriptionExpiresAt: true,
        _count: { select: { domains: true, adminUsers: true, products: true } },
      },
    }),
  ]);

  const data = await Promise.all(
    organizations.map(async (org) => ({
      ...org,
      subscriptionStatus: await reconcileSubscriptionStatus(org),
    }))
  );

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
