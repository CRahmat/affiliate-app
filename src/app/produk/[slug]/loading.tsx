import { Skeleton } from "@/components/ui-public/Skeleton";

export default function Loading() {
  return (
    <main className="w-full flex-1 bg-white px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">
        <Skeleton className="mb-8 h-32 w-full rounded-3xl" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-square w-full" />
          <div className="flex flex-col gap-4 rounded-3xl bg-cream-50 p-6">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-7 w-full" />
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-8">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </main>
  );
}
