import { Skeleton } from "@/components/ui-public/Skeleton";

export default function Loading() {
  return (
    <main className="w-full flex-1 bg-white px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-3">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[16/10] w-full rounded-3xl" />
          ))}
        </div>
      </div>
    </main>
  );
}
