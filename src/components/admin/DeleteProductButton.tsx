"use client";

import { useTransition } from "react";
import { deleteProductAction } from "@/app/admin/(dashboard)/products/actions";
import { Button } from "@/components/ui/Button";

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="danger"
      size="sm"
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
    >
      {isPending ? "Menghapus..." : "Hapus"}
    </Button>
  );
}
