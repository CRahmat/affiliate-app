import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { parseHighlights, parseSpecifications } from "@/lib/products";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

const ORDER_COLUMNS: (keyof Prisma.ProductOrderByWithRelationInput | null)[] = [
  "name",
  null, // organization.name
  "price",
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

  const where: Prisma.ProductWhereInput = {
    ...(organizationId ? { organizationId } : {}),
    ...(searchValue ? { name: { contains: searchValue } } : {}),
  };

  let orderBy: Prisma.ProductOrderByWithRelationInput = { DateIn: "desc" };
  if (orderColumnIndex === 1) orderBy = { organization: { name: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, rawProducts] = await Promise.all([
    rawPrisma.product.count({ where: organizationId ? { organizationId } : {} }),
    rawPrisma.product.count({ where }),
    rawPrisma.product.findMany({
      where,
      orderBy,
      skip: start,
      take: takeFromLength(length),
      select: {
        id: true,
        name: true,
        price: true,
        compareAtPrice: true,
        badge: true,
        imageUrl: true,
        categoryId: true,
        pageId: true,
        description: true,
        highlights: true,
        specifications: true,
        organization: { select: { id: true, name: true } },
        category: { select: { name: true } },
        platformLinks: {
          orderBy: { sortOrder: "asc" },
          select: { platformId: true, affiliateUrl: true, platform: { select: { name: true, color: true } } },
        },
        images: { select: { url: true }, orderBy: { sortOrder: "asc" } },
        reviews: {
          select: { id: true, reviewerName: true, rating: true, comment: true, reviewedAt: true },
          orderBy: [{ sortOrder: "asc" }],
        },
      },
    }),
  ]);

  const data = rawProducts.map((p) => ({
    ...p,
    highlights: parseHighlights(p.highlights),
    specifications: parseSpecifications(p.specifications),
    images: p.images.map((i) => i.url),
  }));

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
