import type { ReactNode } from "react";

export function ComponentPreviewFrame({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-ink-900/5 p-4 sm:p-10">
      <div className="mx-auto overflow-hidden rounded-xl border border-ink-900/10 bg-white shadow-xl shadow-ink-900/10">
        <div className="flex items-center gap-3 border-b border-ink-900/10 bg-ink-900/[0.03] px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="flex-1 truncate rounded-md bg-white px-3 py-1 text-center text-[11px] text-ink-400 ring-1 ring-ink-900/10">
            yourtoko.com
          </div>
        </div>
        <div className="min-w-6xl">{children}</div>
      </div>
    </div>
  );
}
