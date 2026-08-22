import type { SubscriptionStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Kalau masa berlaku sudah lewat tapi status masih ACTIVE (belum sempat diubah manual),
 * otomatis pindahkan ke INACTIVE. Dipanggil lazy di setiap titik baca (bukan lewat cron)
 * supaya statusnya selalu benar begitu ada yang membuka halaman terkait. File ini terpisah
 * dari `subscription.ts` karena bergantung ke `prisma` (lewat `next/headers`) yang tidak
 * boleh ikut ter-bundle ke Client Component seperti `OrganizationDetail.tsx`.
 */
export async function reconcileSubscriptionStatus(org: {
  id: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt: Date | null;
}): Promise<SubscriptionStatus> {
  const isPastDue = org.subscriptionExpiresAt !== null && org.subscriptionExpiresAt.getTime() < Date.now();
  if (isPastDue && org.subscriptionStatus === "ACTIVE") {
    await prisma.organization.update({ where: { id: org.id }, data: { subscriptionStatus: "INACTIVE" } });
    return "INACTIVE";
  }
  return org.subscriptionStatus;
}
