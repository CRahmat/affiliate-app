"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePrivilege } from "@/lib/session";

const RETENTION_MONTHS = 12;

export async function purgeOldAnalyticsAction(): Promise<void> {
  await requirePrivilege("analytics");

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - RETENTION_MONTHS);

  await prisma.$transaction([
    prisma.pageView.deleteMany({ where: { createdAt: { lt: cutoff } } }),
    prisma.affiliateClick.deleteMany({ where: { createdAt: { lt: cutoff } } }),
  ]);

  revalidatePath("/admin/analytics");
}
