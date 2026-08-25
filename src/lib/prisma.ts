import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import { getCurrentOrganizationId } from "@/lib/organization";
import { SESSION_COOKIE_NAME, PLATFORM_SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

// Model yang datanya milik 1 tenant dan harus otomatis dibatasi ke organisasi yang
// sedang aktif untuk operasi BACA (findMany/findFirst/count/aggregate/groupBy).
// `AdminUser`/`Role` sengaja TIDAK dimasukkan — proses login harus mencari AdminUser
// lewat email SEBELUM organisasi diketahui, jadi tidak bisa di-scope otomatis; role
// & user di-filter manual di halaman admin yang bersangkutan.
//
// Operasi TULIS (create/update/upsert/delete) sengaja tidak disentuh extension ini:
// TypeScript mewajibkan field wajib (termasuk `organizationId`) diisi eksplisit saat
// `create`, dan `update`/`delete` di seluruh app selalu mengacu `where: { id }` (uuid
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

// Model dengan audit trail penuh (DateIn/DateUp/UserIn/UserUp/IsDeleted). Untuk model
// ini: baca (findMany/findFirst/count/aggregate/groupBy) otomatis difilter
// IsDeleted:false, dan delete/deleteMany diubah otomatis jadi soft-delete
// (update IsDeleted:true). Semua panggilan `.delete()` yang sudah ada di action file
// TIDAK perlu diubah — otomatis jadi soft-delete lewat extension ini.
//
// Catatan: relasi `onDelete: Restrict` (mis. Category -> Brand, Product -> Brand) cuma
// berlaku untuk DELETE SQL asli. Karena delete di sini dikonversi jadi UPDATE, proteksi
// "tidak bisa hapus Brand yang masih punya Category aktif" itu TIDAK lagi otomatis
// dicegah DB — perlu dicek manual di action kalau proteksi itu masih diinginkan.
const SOFT_DELETE_MODELS = new Set([
  "Theme",
  "Component",
  "PlatformAdmin",
  "Organization",
  "Domain",
  "AdminUser",
  "Role",
  "Privilege",
  "Category",
  "Platform",
  "Product",
  "Brand",
  "ProductReview",
  "SiteSetting",
  "StaffMember",
  "Milestone",
  "Article",
]);

const READ_OPERATIONS = new Set(["findMany", "findFirst", "count", "aggregate", "groupBy"]);

/**
 * Id actor (AdminUser atau PlatformAdmin) dari cookie session saat ini, dipakai untuk
 * mengisi UserIn/UserUp otomatis. Dibungkus try/catch karena `cookies()` melempar error
 * kalau dipanggil di luar request scope (mis. skrip seed lewat PrismaClient terpisah).
 */
async function getCurrentActorId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const adminId = await verifySessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
    if (adminId) return adminId;

    const platformAdminId = await verifySessionToken(
      cookieStore.get(PLATFORM_SESSION_COOKIE_NAME)?.value
    );
    if (platformAdminId) return `platform:${platformAdminId}`;

    return null;
  } catch {
    return null;
  }
}

function clientDelegate(client: PrismaClient, model: string) {
  const key = model.charAt(0).toLowerCase() + model.slice(1);
  return (client as unknown as Record<string, Record<string, (args: unknown) => unknown>>)[key];
}

function withTenantScope(client: PrismaClient) {
  return client.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const runQuery = query as (args: any) => Promise<any>;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          let nextArgs: any = args;
          if (!model) return runQuery(nextArgs);

          if (AUTO_SCOPED_MODELS.has(model) && READ_OPERATIONS.has(operation)) {
            const organizationId = await getCurrentOrganizationId();
            const current = (nextArgs ?? {}) as { where?: Record<string, unknown> };
            nextArgs = { ...current, where: { ...current.where, organizationId } };
          }

          if (SOFT_DELETE_MODELS.has(model)) {
            if (READ_OPERATIONS.has(operation)) {
              const current = (nextArgs ?? {}) as { where?: Record<string, unknown> };
              nextArgs = {
                ...current,
                where: { ...current.where, IsDeleted: current.where?.IsDeleted ?? false },
              };
            }

            if (operation === "delete" || operation === "deleteMany") {
              const actorId = await getCurrentActorId();
              const current = (nextArgs ?? {}) as { where?: Record<string, unknown> };
              const data = { IsDeleted: true, UserUp: actorId };
              const delegate = clientDelegate(client, model);
              return operation === "delete"
                ? delegate.update({ where: current.where, data })
                : delegate.updateMany({ where: current.where, data });
            }

            if (operation === "create") {
              const actorId = await getCurrentActorId();
              const current = (nextArgs ?? {}) as { data?: Record<string, unknown> };
              nextArgs = { ...current, data: { UserIn: actorId, ...current.data } };
            }

            if (operation === "update" || operation === "updateMany") {
              const actorId = await getCurrentActorId();
              const current = (nextArgs ?? {}) as { data?: Record<string, unknown> };
              nextArgs = { ...current, data: { UserUp: actorId, ...current.data } };
            }

            if (operation === "upsert") {
              const actorId = await getCurrentActorId();
              const current = (nextArgs ?? {}) as {
                create?: Record<string, unknown>;
                update?: Record<string, unknown>;
              };
              nextArgs = {
                ...current,
                create: { UserIn: actorId, ...current.create },
                update: { UserUp: actorId, ...current.update },
              };
            }
          }

          return runQuery(nextArgs);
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
