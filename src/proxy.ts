import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, PLATFORM_SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isSubscriptionLocked } from "@/lib/subscription";
import { reconcileSubscriptionStatus } from "@/lib/subscriptionServer";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/platform")) {
    if (pathname === "/platform/login") {
      return NextResponse.next();
    }

    const token = request.cookies.get(PLATFORM_SESSION_COOKIE_NAME)?.value;
    const adminId = await verifySessionToken(token);

    if (!adminId) {
      const loginUrl = new URL("/platform/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const userId = await verifySessionToken(token);

    if (!userId) {
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // Public storefront: lock it out if the tenant's subscription isn't active.
  const host = request.headers.get("host") ?? "";
  const domain = await prisma.domain.findFirst({
    where: { hostname: host },
    select: {
      organization: { select: { id: true, subscriptionStatus: true, subscriptionExpiresAt: true } },
    },
  });

  if (domain) {
    const effectiveStatus = await reconcileSubscriptionStatus(domain.organization);
    if (isSubscriptionLocked(effectiveStatus)) {
      return NextResponse.rewrite(new URL("/langganan-nonaktif", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/platform/:path*",
    "/((?!admin|platform|api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
