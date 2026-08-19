"use client";

import { useTransition } from "react";
import { deleteProductAction } from "@/app/admin/actions";

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (!window.confirm(`Hapus produk "${name}"? Tindakan ini tidak bisa dibatalkan.`)) {
          return;
        }
        const formData = new FormData();
        formData.set("id", id);
        startTransition(() => {
          deleteProductAction(formData);
        });
      }}
      className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isPending ? "Menghapus..." : "Hapus"}
    </button>
  );
}
