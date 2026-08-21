import { Skeleton, ProductGridSkeleton } from "@/components/ui-public/Skeleton";

export default function Loading() {
  return (
    <main className="w-full flex-1 bg-white px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="mt-7 flex justify-center gap-2.5">
          <Skeleton className="h-9 w-32 rounded-full" />
          <Skeleton className="h-9 w-32 rounded-full" />
          <Skeleton className="h-9 w-32 rounded-full" />
        </div>
        <div className="mt-10">
          <ProductGridSkeleton count={9} />
        </div>
      </div>
    </main>
  );
}
