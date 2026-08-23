import { useState } from "react";

export function usePagination<T>(items: T[], initialPageSize = 10) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const totalItems = items.length;
  const isUnlimited = pageSize <= 0;
  const totalPages = isUnlimited ? 1 : Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(page, 1), totalPages);

  const pageItems = isUnlimited ? items : items.slice((safePage - 1) * pageSize, safePage * pageSize);

  function changePageSize(size: number) {
    setPageSize(size);
    setPage(1);
  }

  return {
    page: safePage,
    setPage,
    pageSize,
    setPageSize: changePageSize,
    totalItems,
    totalPages,
    pageItems,
  };
}
