"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function sendTrackEvent(payload: Record<string, unknown>) {
  try {
    const body = JSON.stringify(payload);
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch("/api/track", {
      method: "POST",
      body,
      headers: { "Content-Type": "application/json" },
      keepalive: true,
    });
  } catch {
    // Analytics tidak boleh membuat halaman error.
  }
}

export function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  useEffect(() => {
    // Platform Admin lintas tenant (tanpa organizationId tunggal) sengaja belum
    // dilacak — lihat komentar `source` di model PageView. Admin tenant (/admin) SUDAH
    // dilacak (ditandai source "ADMIN" di server) supaya bisa dibedakan dari trafik
    // publik di dashboard Analytics.
    if (pathname.startsWith("/platform")) return;

    sendTrackEvent({
      type: "pageview",
      path: query ? `${pathname}?${query}` : pathname,
      referrer: document.referrer || null,
    });
  }, [pathname, query]);

  return null;
}
