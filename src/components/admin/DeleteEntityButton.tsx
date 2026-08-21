"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function DeleteEntityButton({
  id,
  name,
  confirmLabel,
  action,
}: {
  id: string;
  name: string;
  confirmLabel: string;
  action: (formData: FormData) => Promise<{ error?: string } | void>;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant="danger"
        size="sm"
        disabled={isPending}
        onClick={() => {
          if (!window.confirm(confirmLabel.replace("{name}", name))) return;
          setError(null);
          const formData = new FormData();
          formData.set("id", id);
          startTransition(async () => {
            const result = await action(formData);
            if (result?.error) setError(result.error);
          });
        }}
      >
        <Trash2 size={12} /> {isPending ? "Menghapus..." : "Hapus"}
      </Button>
      {error && <p className="max-w-[180px] text-right text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
