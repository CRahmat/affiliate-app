"use client";

import DataTablesComponent from "datatables.net-react";
import DT from "datatables.net-dt";
import "datatables.net-dt/css/dataTables.dataTables.css";
import "@/components/ui/datatable-theme.css";
import type { Options, ColumnsConfig } from "datatables.net";

// Not a React hook — DataTables' static registration method just happens to be named `use`.
// eslint-disable-next-line react-hooks/rules-of-hooks
DataTablesComponent.use(DT);

const INDONESIAN_LANGUAGE: Options["language"] = {
  searchPlaceholder: "Cari...",
  lengthMenu: "Tampilkan _MENU_ data",
  info: "Menampilkan _START_–_END_ dari _TOTAL_ data",
  infoEmpty: "Tidak ada data",
  infoFiltered: "(disaring dari _MAX_ total data)",
  paginate: { first: "Awal", previous: "Sebelumnya", next: "Berikutnya", last: "Akhir" },
  zeroRecords: "Tidak ada data yang cocok",
};

export type DataTableColumn = ColumnsConfig;
export type DataTableSlot<T> = (data: unknown, row: T) => React.ReactElement;

export function AdminDataTable<T>({
  data,
  columns,
  slots,
  emptyMessage,
  pageLength = 10,
  className = "",
}: {
  data: T[];
  columns: DataTableColumn[];
  slots?: Record<number, DataTableSlot<T>>;
  emptyMessage: string;
  pageLength?: number;
  className?: string;
}) {
  return (
    <div
      className={`dt-shell overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5 ${className}`}
    >
      <DataTablesComponent
        data={data}
        columns={columns}
        slots={slots}
        className="w-full"
        options={{
          language: { ...INDONESIAN_LANGUAGE, emptyTable: emptyMessage },
          pageLength,
          lengthMenu: [
            [10, 25, 50, -1],
            [10, 25, 50, "Semua"],
          ],
        }}
      />
    </div>
  );
}
