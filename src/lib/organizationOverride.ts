import { AsyncLocalStorage } from "async_hooks";

export type PlatformOverrideContext = {
  organizationId: string;
  platformAdminName: string;
  platformAdminEmail: string;
};

const storage = new AsyncLocalStorage<PlatformOverrideContext>();

/**
 * Jalankan `fn` seolah-olah sebagai admin tenant `organizationId`, tanpa sesi AdminUser
 * sungguhan — dipakai supaya halaman & server action CMS tenant (Produk/Merek/Platform/
 * Pengaturan) bisa dipakai ulang apa adanya dari Platform Admin. Konteks ini hanya hidup
 * selama satu pemanggilan async yang berkesinambungan (satu render halaman, atau satu
 * invokasi server action) — tidak pernah bocor ke request lain.
 */
export function runAsPlatformAdmin<T>(ctx: PlatformOverrideContext, fn: () => Promise<T>): Promise<T> {
  return storage.run(ctx, fn);
}

export function getPlatformOverrideContext(): PlatformOverrideContext | undefined {
  return storage.getStore();
}
