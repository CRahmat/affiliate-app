import { PrismaClient } from "@prisma/client";
import { getCurrentOrganizationId } from "@/lib/organization";

// Model yang datanya milik 1 tenant dan harus otomatis dibatasi ke organisasi yang
// sedang aktif untuk operasi BACA (findMany/findFirst/count/aggregate/groupBy).
// `AdminUser`/`Role` sengaja TIDAK dimasukkan — proses login harus mencari AdminUser
// lewat email SEBELUM organisasi diketahui, jadi tidak bisa di-scope otomatis; role
// & user di-filter manual di halaman admin yang bersangkutan.
//
// Operasi TULIS (create/update/upsert/delete) sengaja tidak disentuh extension ini:
// TypeScript mewajibkan field wajib (termasuk `organizationId`) diisi eksplisit saat
// `create`, dan `update`/`delete` di seluruh app selalu mengacu `where: { id }` (cuid
// acak, aman lintas tenant) — jadi organizationId ditulis eksplisit di tiap server
// action, bukan disuntik diam-diam.
const AUTO_SCOPED_MODELS = new Set([
  "Category",
  "Platform",
  "Brand",
  "Product",
  "SiteSetting",
  "PageView",
  "AffiliateClick",
  "StaffMember",
  "Milestone",
  "Article",
  "ReservationRequest",
  "ContactMessage",
]);

const READ_OPERATIONS = new Set(["findMany", "findFirst", "count", "aggregate", "groupBy"]);

function withTenantScope(client: PrismaClient) {
  return client.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          if (model && AUTO_SCOPED_MODELS.has(model) && READ_OPERATIONS.has(operation)) {
            const organizationId = await getCurrentOrganizationId();
            const current = (args ?? {}) as { where?: Record<string, unknown> };
            args = { ...current, where: { ...current.where, organizationId } };
          }
          return query(args);
        },
      },
    },
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof withTenantScope> | undefined;
  rawPrisma: PrismaClient | undefined;
};

const basePrisma = globalForPrisma.rawPrisma ?? new PrismaClient();
export const prisma = globalForPrisma.prisma ?? withTenantScope(basePrisma);

/**
 * Client TANPA auto-scope tenant — dipakai khusus oleh halaman lintas-tenant Platform
 * Admin (mis. tabel Produk/Merek/Platform/Pengguna gabungan semua tenant) yang memang
 * butuh baca lintas organisasi sekaligus. Jangan dipakai di kode tenant biasa.
 */
export const rawPrisma = basePrisma;

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.rawPrisma = basePrisma;
}
