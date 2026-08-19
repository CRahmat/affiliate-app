import type { Platform } from "@prisma/client";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatPrice(value: number): string {
  return rupiah.format(value);
}

export function platformLabel(platform: Platform): string {
  return platform === "SHOPEE" ? "Shopee" : "TikTok Shop";
}

export function discountPercent(price: number, compareAtPrice: number | null): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  return Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
}
