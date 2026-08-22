"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { deleteOrganizationAction } from "@/app/platform/(dashboard)/organizations/actions";

export function DeleteOrganizationButton({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [typedName, setTypedName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const canDelete = typedName.trim() === name;

  function handleDelete() {
    setError(null);
    const formData = new FormData();
    formData.set("id", id);
    startTransition(async () => {
      const result = await deleteOrganizationAction(formData);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
    });
  }

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        Hapus
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Hapus Organisasi "${name}"?`}
        description="Semua data organisasi ini — produk, halaman, kategori, pengguna admin, domain — akan ikut terhapus permanen. Tindakan ini tidak bisa dibatalkan."
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-ink-700">
            Ketik <span className="font-semibold text-ink-900">{name}</span> untuk mengonfirmasi.
          </p>
          <Input
            value={typedName}
            onChange={(e) => setTypedName(e.target.value)}
            placeholder={name}
            autoFocus
          />
          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <div className="flex items-center gap-3 pt-1">
            <Button
              variant="danger"
              disabled={!canDelete || isPending}
              onClick={handleDelete}
            >
              {isPending ? "Menghapus..." : "Hapus Permanen"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Batal
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
