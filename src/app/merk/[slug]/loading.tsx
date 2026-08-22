import { Skeleton, ProductGridSkeleton } from "@/components/ui-public/Skeleton";

export default function Loading() {
  return (
    <>
      <header className="border-b border-ink-900/8 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="hidden h-9 w-64 sm:block" />
        </div>
      </header>

      <main className="w-full flex-1 bg-white">
        <Skeleton className="h-64 w-full rounded-none sm:h-80" />

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="mt-10">
            <ProductGridSkeleton />
          </div>
        </div>
      </main>
    </>
  );
}
