"use client";

import dynamic from "next/dynamic";
import type { ReactElement } from "react";
import type { DataTableColumn, DataTableSlot } from "./DataTableInner";

export type { DataTableColumn, DataTableSlot };

type AdminDataTableProps<T> = {
  data?: T[];
  ajaxUrl?: string;
  columns: DataTableColumn[];
  slots?: Record<number, DataTableSlot<T>>;
  emptyMessage: string;
  pageLength?: number;
  className?: string;
};

// `datatables.net-dt` (jQuery-based) touches the browser-only `location` global at
// module-eval time, which crashes Next.js's server render of this "use client"
// component. Loading it with `ssr: false` defers evaluation to the browser.
const AdminDataTableClient = dynamic(
  () => import("./DataTableInner").then((mod) => mod.AdminDataTable),
  {
    ssr: false,
    loading: () => <div className="h-40 w-full animate-pulse rounded-2xl bg-ink-900/6" />,
  }
) as unknown as <T>(props: AdminDataTableProps<T>) => ReactElement;

export function AdminDataTable<T>(props: AdminDataTableProps<T>) {
  return <AdminDataTableClient {...props} />;
}
