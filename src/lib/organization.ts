import { cache } from "react";
import { headers } from "next/headers";
import { PrismaClient } from "@prisma/client";
import { getCurrentAdmin } from "@/lib/session";

// Client mentah terpisah (bukan `prisma` yang di-extend di src/lib/prisma.ts) khusus
// untuk lookup Domain -> Organization. Dipisah supaya tidak ada import melingkar
// dengan extension di prisma.ts, yang justru butuh fungsi di file ini.
const domainLookupClient = new PrismaClient();

export class TenantNotFoundError extends Error {
  constructor() {
    super("Domain ini belum terdaftar ke organisasi manapun.");
  }
}

/**
 * Tenant "saat ini": dari sesi admin yang login (panel admin ada di 1 domain platform
 * bersama, bukan per-domain-tenant), atau kalau tidak ada sesi, dari custom domain
 * yang diakses pengunjung publik (tabel `Domain`). Dibungkus `cache()` supaya cuma
 * di-resolve sekali per request meski dipanggil dari banyak tempat.
 */
export const getCurrentOrganizationId = cache(async (): Promise<string> => {
  const admin = await getCurrentAdmin();
  if (admin) return admin.organizationId;

  const host = (await headers()).get("host") ?? "";
  const domain = await domainLookupClient.domain.findFirst({ where: { hostname: host } });
  if (!domain) throw new TenantNotFoundError();

  return domain.organizationId;
});
