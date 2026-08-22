function Block({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-xl bg-ink-900/6 ${className}`} />;
}

function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-4 rounded-2xl border border-ink-900/8 bg-white p-5">
          <div className="flex items-center gap-3">
            <Block className="h-10 w-10 rounded-xl" />
            <Block className="h-3 w-20" />
          </div>
          <Block className="h-8 w-16" />
        </div>
      ))}
    </div>
  );
}

export function DashboardContentSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-2">
        <Block className="h-7 w-40" />
        <Block className="h-3 w-64" />
      </div>
      <StatCardsSkeleton />
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 lg:col-span-2">
          <Block className="h-4 w-32" />
          <Block className="mt-4 h-52 w-full" />
        </div>
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5">
          <Block className="h-4 w-32" />
          <Block className="mt-4 h-52 w-full" />
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-ink-900/8 bg-white p-5">
        <Block className="mb-4 h-4 w-32" />
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Block key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function TableContentSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Block className="h-7 w-40" />
          <Block className="h-3 w-56" />
        </div>
        <Block className="h-10 w-36 shrink-0" />
      </div>
      <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white">
        <div className="border-b border-ink-900/8 p-4">
          <Block className="h-4 w-full max-w-md" />
        </div>
        <div className="flex flex-col divide-y divide-ink-900/8">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <Block className="h-9 w-9 shrink-0 rounded-lg" />
              <Block className="h-4 flex-1" />
              <Block className="h-4 w-20" />
              <Block className="h-4 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FormContentSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-2">
        <Block className="h-7 w-48" />
        <Block className="h-3 w-64" />
      </div>
      <div className="max-w-2xl rounded-2xl border border-ink-900/8 bg-white p-6">
        <div className="flex flex-col gap-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Block className="h-3 w-24" />
              <Block className="h-10 w-full" />
            </div>
          ))}
          <Block className="mt-2 h-10 w-32" />
        </div>
      </div>
    </div>
  );
}

export function AnalyticsContentSkeleton() {
  return (
    <div>
      <div className="mb-6 flex flex-col gap-2">
        <Block className="h-7 w-40" />
        <Block className="h-3 w-64" />
      </div>
      <StatCardsSkeleton />
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5 lg:col-span-2">
          <Block className="h-52 w-full" />
        </div>
        <div className="rounded-2xl border border-ink-900/8 bg-white p-5">
          <Block className="h-52 w-full" />
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-ink-900/8 bg-white p-5">
        <Block className="mb-4 h-4 w-32" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Block key={i} className="mb-2 h-8 w-full" />
        ))}
      </div>
    </div>
  );
}

export function CardStackContentSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <div className="flex flex-col gap-6">
      <Block className="h-4 w-40" />
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-ink-900/8 bg-white p-6">
          <Block className="mb-4 h-5 w-32" />
          <div className="flex flex-col gap-3">
            <Block className="h-10 w-full" />
            <Block className="h-10 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
