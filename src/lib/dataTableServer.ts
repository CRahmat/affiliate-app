import { NextResponse, type NextRequest } from "next/server";

/**
 * Parameter request server-side DataTables.net, dikirim sebagai query string GET
 * (draw, start, length, search[value], order[0][column], order[0][dir], ...).
 * Lihat https://datatables.net/manual/server-side dan
 * node_modules/datatables.net/types/types.d.ts (`Config['ajax']`, `serverSide`).
 */
export type DataTableQuery = {
  draw: number;
  start: number;
  /** -1 berarti "Semua" (lengthMenu) — jangan dipakai langsung sebagai Prisma `take`. */
  length: number;
  searchValue: string;
  orderColumnIndex: number | null;
  orderDir: "asc" | "desc";
};

export function parseDataTableQuery(request: NextRequest): DataTableQuery {
  const params = request.nextUrl.searchParams;

  const draw = Number.parseInt(params.get("draw") ?? "1", 10) || 1;
  const start = Number.parseInt(params.get("start") ?? "0", 10) || 0;
  const lengthRaw = Number.parseInt(params.get("length") ?? "10", 10);
  const length = Number.isFinite(lengthRaw) ? lengthRaw : 10;
  const searchValue = (params.get("search[value]") ?? "").trim();

  const orderColumnRaw = params.get("order[0][column]");
  const orderColumnIndex = orderColumnRaw !== null && orderColumnRaw !== "" ? Number.parseInt(orderColumnRaw, 10) : null;
  const orderDir: "asc" | "desc" = params.get("order[0][dir]") === "desc" ? "desc" : "asc";

  return { draw, start, length, searchValue, orderColumnIndex, orderDir };
}

/** DataTables convention: `length === -1` means "All" — no `take` limit. */
export function takeFromLength(length: number): number | undefined {
  return length === -1 ? undefined : length;
}

export function dataTableResponse<T>(opts: {
  draw: number;
  recordsTotal: number;
  recordsFiltered: number;
  data: T[];
}) {
  return NextResponse.json(opts);
}
