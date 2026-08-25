"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { purgeOldAnalyticsAction } from "@/app/admin/(dashboard)/analytics/actions";
import { confirmAction } from "@/lib/confirm";

export function PurgeAnalyticsButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      disabled={isPending}
      onClick={async () => {
        const confirmed = await confirmAction({
          title: "Hapus permanen semua data analytics yang lebih lama dari 12 bulan?",
          text: "Tindakan ini tidak bisa dibatalkan.",
        });
        if (!confirmed) return;
        startTransition(() => {
          purgeOldAnalyticsAction();
        });
      }}
    >
      <Trash2 size={12} /> {isPending ? "Menghapus..." : "Bersihkan data >12 bulan"}
    </Button>
  );
}
