import { TableContentSkeleton, TenantFilterSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <CrossTenantPagesSkeleton />
  );
}

/** `CrossTenantPageTable` selalu didahului `CrossTenantFilterBar` (dropdown tenant) di atasnya. */
function CrossTenantPagesSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-32 animate-pulse rounded-xl bg-ink-900/6" />
          <div className="h-3 w-72 animate-pulse rounded-xl bg-ink-900/6" />
        </div>
        <div className="h-10 w-36 shrink-0 animate-pulse rounded-xl bg-ink-900/6" />
      </div>
      <TenantFilterSkeleton />
      <TableContentSkeleton rows={6} columns={4} avatar="circle" header={false} />
    </div>
  );
}
