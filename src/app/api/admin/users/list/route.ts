import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { parseDataTableQuery, takeFromLength, dataTableResponse } from "@/lib/dataTableServer";

// AdminUser sengaja tidak ada di AUTO_SCOPED_MODELS (lihat komentar di src/lib/prisma.ts)
// jadi organizationId difilter manual di sini, sama seperti page.tsx lama.
const ORDER_COLUMNS: (keyof Prisma.AdminUserOrderByWithRelationInput | null)[] = [
  "name",
  "email",
  null, // role.name
  "lastLoginAt",
  null, // aksi
];

/**
 * Halaman ini dipakai ulang oleh Platform Admin yang membuka
 * /platform/organizations/[id]/users lewat `runAsPlatformAdmin` (lihat
 * organizationOverride.ts) — tapi konteks override itu cuma hidup selama render SSR
 * awal, TIDAK ikut terbawa ke request AJAX terpisah ini. Jadi di sini kita coba sesi
 * AdminUser biasa dulu; kalau tidak ada, baru terima sesi Platform Admin DENGAN
 * `organizationId` eksplisit dari query string (dikirim oleh UserTable saat di-render
 * dalam mode override — lihat basePath/organizationId di UsersManager).
 */
async function resolveOrganizationId(request: NextRequest): Promise<string | null> {
  try {
    const admin = await requirePrivilege("users");
    return admin.organizationId;
  } catch {
    // fall through to platform-admin override
  }

  try {
    await requirePlatformAdmin();
  } catch {
    return null;
  }
  return request.nextUrl.searchParams.get("organizationId");
}

export async function GET(request: NextRequest) {
  const organizationId = await resolveOrganizationId(request);
  if (!organizationId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { draw, start, length, searchValue, orderColumnIndex, orderDir } = parseDataTableQuery(request);

  const where: Prisma.AdminUserWhereInput = {
    organizationId,
    ...(searchValue
      ? { OR: [{ name: { contains: searchValue } }, { email: { contains: searchValue } }] }
      : {}),
  };

  let orderBy: Prisma.AdminUserOrderByWithRelationInput = { DateIn: "asc" };
  if (orderColumnIndex === 2) orderBy = { role: { name: orderDir } };
  else {
    const field = orderColumnIndex !== null ? ORDER_COLUMNS[orderColumnIndex] : null;
    if (field) orderBy = { [field]: orderDir };
  }

  const [recordsTotal, recordsFiltered, data] = await Promise.all([
    prisma.adminUser.count({ where: { organizationId } }),
    prisma.adminUser.count({ where }),
    prisma.adminUser.findMany({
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
      },
    }),
  ]);

  return dataTableResponse({ draw, recordsTotal, recordsFiltered, data });
}
