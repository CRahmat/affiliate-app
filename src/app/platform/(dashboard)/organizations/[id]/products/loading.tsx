import { TableContentSkeleton, FreeSearchBoxSkeleton } from "@/components/admin/AdminContentSkeletons";

export default function Loading() {
  return (
    <ProductsSkeleton />
  );
}

/** Sama seperti admin/products: `ProductsManager` (dipakai ulang lewat `runAsPlatformAdmin`)
 * selalu menampilkan `ProductSearchBox`-nya sendiri di atas `ProductTable`. */
function ProductsSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="h-7 w-32 animate-pulse rounded-xl bg-ink-900/6" />
          <div className="h-3 w-72 animate-pulse rounded-xl bg-ink-900/6" />
        </div>
        <div className="h-10 w-40 shrink-0 animate-pulse rounded-xl bg-ink-900/6" />
      </div>
      <FreeSearchBoxSkeleton />
      <TableContentSkeleton rows={8} columns={4} controls="reorder" avatar="square" header={false} />
    </div>
  );
}
