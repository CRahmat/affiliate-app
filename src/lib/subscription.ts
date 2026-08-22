import type { SubscriptionStatus } from "@prisma/client";

export const SUBSCRIPTION_STATUS_LABEL: Record<SubscriptionStatus, string> = {
  ACTIVE: "Aktif",
  INACTIVE: "Nonaktif",
};

export const SUBSCRIPTION_STATUS_TONE: Record<SubscriptionStatus, "brand" | "accent" | "neutral" | "red"> = {
  ACTIVE: "brand",
  INACTIVE: "neutral",
};

export function isSubscriptionLocked(status: SubscriptionStatus): boolean {
  return status === "INACTIVE";
}

const DAY_MS = 24 * 60 * 60 * 1000;

export type ExpiryBadgeInfo = { label: string; className: string };

/**
 * Badge warna soft yang progresif mengikuti sisa masa berlaku langganan — makin dekat
 * expired makin merah, masih lama makin hijau. Dipakai di daftar tenant supaya bisa
 * kelihatan sekilas mana yang perlu segera diperpanjang.
 */
export function getExpiryBadge(expiresAt: Date | null, status: SubscriptionStatus): ExpiryBadgeInfo {
  if (status === "INACTIVE" && !expiresAt) {
    return { label: "Nonaktif", className: "bg-red-50 text-red-700" };
  }
  if (!expiresAt) {
    return { label: "Tanpa batas", className: "bg-ink-900/5 text-ink-500" };
  }

  const daysLeft = Math.ceil((expiresAt.getTime() - Date.now()) / DAY_MS);

  if (daysLeft <= 0) {
    return { label: "Kedaluwarsa", className: "bg-red-50 text-red-700" };
  }
  if (daysLeft <= 3) {
    return { label: `${daysLeft} hari lagi`, className: "bg-red-50 text-red-700" };
  }
  if (daysLeft <= 10) {
    return { label: `${daysLeft} hari lagi`, className: "bg-orange-50 text-orange-700" };
  }
  if (daysLeft <= 30) {
    return { label: `${daysLeft} hari lagi`, className: "bg-amber-50 text-amber-700" };
  }
  return { label: `${daysLeft} hari lagi`, className: "bg-green-50 text-green-700" };
}
