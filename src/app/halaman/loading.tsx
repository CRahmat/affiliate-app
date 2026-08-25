import { Skeleton } from "@/components/ui-public/Skeleton";

export default function Loading() {
  return (
    <>
      <header className="border-b border-ink-900/8 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="hidden h-9 w-64 sm:block" />
        </div>
      </header>

      <main className="w-full flex-1 bg-white px-4 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-9 w-56" />
            <Skeleton className="h-4 w-72" />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col overflow-hidden rounded-3xl bg-neutral-100">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="flex items-center justify-between gap-3 p-6">
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-5 w-28" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="h-9 w-9 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
