import { Skeleton, ProductGridSkeleton } from "@/components/ui-public/Skeleton";

export default function Loading() {
  return (
    <main className="w-full flex-1 bg-white px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-4 h-40 w-full rounded-3xl" />
        <div className="mt-8 flex justify-center gap-2.5">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
        <div className="mt-10">
          <ProductGridSkeleton />
        </div>
      </div>
    </main>
  );
}
