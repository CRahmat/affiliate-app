import { FormContentSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <PlatformSettingsSkeleton />
  );
}

/** Halaman ini punya `TenantSettingsPicker` (dropdown pilih tenant) sebelum form-nya muncul,
 * beda dari admin/settings & organizations/[id]/settings yang langsung menampilkan form. */
function PlatformSettingsSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-2">
        <div className="h-7 w-48 animate-pulse rounded-xl bg-ink-900/6" />
        <div className="h-3 w-72 animate-pulse rounded-xl bg-ink-900/6" />
      </div>
      <div className="mb-6 max-w-sm">
        <div className="h-9 w-full animate-pulse rounded-xl bg-ink-900/6" />
      </div>
      <FormContentSkeleton header={false} />
    </div>
  );
}
