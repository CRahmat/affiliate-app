"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search } from "lucide-react";
import { OrganizationTable, type OrganizationListItem } from "@/components/platform/OrganizationTable";
import { OrganizationForm } from "@/components/platform/OrganizationForm";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function OrganizationsManager({ organizations }: { organizations: OrganizationListItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  function handleSuccess() {
    setOpen(false);
    router.refresh();
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return organizations;
    return organizations.filter((org) => org.name.toLowerCase().includes(q));
  }, [organizations, search]);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Organisasi</h1>
          <p className="text-sm text-ink-500">Kelola semua organisasi yang memakai platform ini.</p>
        </div>
        <Button type="button" variant="platform" className="shrink-0" onClick={() => setOpen(true)}>
          <Plus size={16} /> Tambah Organisasi
        </Button>
      </div>

      <div className="relative mb-4 max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari organisasi..."
          className="pl-9"
        />
      </div>

      <OrganizationTable organizations={filtered} />

      <Modal open={open} onClose={() => setOpen(false)} title="Tambah Organisasi">
        <OrganizationForm onSuccess={handleSuccess} onCancel={() => setOpen(false)} />
      </Modal>
    </div>
  );
}
