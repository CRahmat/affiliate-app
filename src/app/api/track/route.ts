import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentOrganizationId, TenantNotFoundError } from "@/lib/organization";
import {
  visitorHashFrom,
  isBot,
  parseDevice,
  parseReferrer,
  geoFromHeaders,
  parsePath,
  isRateLimited,
  isDuplicatePageview,
} from "@/lib/analytics/track";

const NO_CONTENT = new NextResponse(null, { status: 204 });

export async function POST(request: NextRequest) {
  const headers = request.headers;
  const userAgent = headers.get("user-agent");

  if (isBot(userAgent)) return NO_CONTENT;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NO_CONTENT;
  }

  const payload = body as {
    type?: string;
    path?: string;
    referrer?: string | null;
    productId?: string;
    platformId?: string;
  };

  const visitorHash = visitorHashFrom(headers);
  if (isRateLimited(visitorHash)) return NO_CONTENT;

  try {
    const organizationId = await getCurrentOrganizationId();

    if (
      payload.type === "click" &&
      typeof payload.productId === "string" &&
      typeof payload.platformId === "string"
    ) {
      const link = await prisma.productPlatformLink.findFirst({
        where: {
          productId: payload.productId,
          platformId: payload.platformId,
          product: { organizationId },
        },
        select: { productId: true, platformId: true },
      });
      if (!link) return NO_CONTENT;

      await prisma.affiliateClick.create({
        data: { organizationId, productId: link.productId, platformId: link.platformId, visitorHash },
      });
      return NO_CONTENT;
    }

    if (payload.type === "pageview" && typeof payload.path === "string") {
      const path = payload.path.slice(0, 500);
      if (isDuplicatePageview(`${visitorHash}:${path}`)) return NO_CONTENT;

      // "ADMIN" = navigasi admin tenant sendiri di panel CMS-nya, "PUBLIC" = pengunjung
      // storefront — dipisah di kolom `source` supaya statistik pengunjung asli di
      // Analytics tidak tercampur trafik internal admin.
      const source = path.startsWith("/admin") ? "ADMIN" : "PUBLIC";

      const { pageType, slug, searchTerm } = parsePath(path);
      const { referrerHost, referrerSource } = parseReferrer(payload.referrer, headers.get("host"));
      const { country, city } = geoFromHeaders(headers);

      const productId = slug
        ? (await prisma.product.findFirst({ where: { slug }, select: { id: true } }))?.id ?? null
        : null;

      // Dihitung di server dengan filter yang sama seperti getProductsPage(),
      // supaya angka "pencarian tanpa hasil" tidak bisa dipalsukan dari client.
      const trimmedTerm = searchTerm ? searchTerm.slice(0, 200) : null;
      const searchResultCount = trimmedTerm
        ? await prisma.product.count({ where: { name: { contains: trimmedTerm } } })
        : null;

      await prisma.pageView.create({
        data: {
          organizationId,
          path,
          pageType,
          source,
          productId,
          referrerHost,
          referrerSource,
          device: parseDevice(userAgent),
          country,
          city,
          searchTerm: trimmedTerm,
          searchResultCount,
          visitorHash,
        },
      });
    }
  } catch (error) {
    if (error instanceof TenantNotFoundError) return NO_CONTENT;
    // Analytics tidak boleh mengganggu pengalaman pengunjung — cukup catat di log server.
    console.error("[track] gagal menyimpan event:", error);
  }

  return NO_CONTENT;
}
