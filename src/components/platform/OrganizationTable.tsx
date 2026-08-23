"use client";

import type { SubscriptionStatus } from "@prisma/client";
import { DeleteOrganizationButton } from "@/components/platform/DeleteOrganizationButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { AdminDataTable, type DataTableSlot } from "@/components/ui/DataTable";
import { SUBSCRIPTION_STATUS_LABEL, SUBSCRIPTION_STATUS_TONE, getExpiryBadge } from "@/lib/subscription";

export type OrganizationListItem = {
  id: string;
  name: string;
  createdAt: Date;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt: Date | null;
  _count: { domains: number; adminUsers: number; products: number };
};

export function OrganizationTable({ organizations }: { organizations: OrganizationListItem[] }) {
  if (organizations.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
        Belum ada organisasi. Klik &quot;Tambah Organisasi&quot; untuk membuat tenant pertama.
      </div>
    );
  }

  const renderName: DataTableSlot<OrganizationListItem> = (_data, row) => (
    <span className="font-medium text-ink-900">{row.name}</span>
  );

  const renderSubscription: DataTableSlot<OrganizationListItem> = (_data, row) => (
    <Badge tone={SUBSCRIPTION_STATUS_TONE[row.subscriptionStatus]}>
      {SUBSCRIPTION_STATUS_LABEL[row.subscriptionStatus]}
    </Badge>
  );

  const renderExpiry: DataTableSlot<OrganizationListItem> = (_data, row) => {
    const expiry = getExpiryBadge(row.subscriptionExpiresAt, row.subscriptionStatus);
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${expiry.className}`}>
        {expiry.label}
      </span>
    );
  };

  const renderCreatedAt: DataTableSlot<OrganizationListItem> = (_data, row) => (
    <span className="text-ink-600">
      {row.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
    </span>
  );

  const renderActions: DataTableSlot<OrganizationListItem> = (_data, row) => (
    <div className="flex items-center justify-end gap-2">
      <Button href={`/platform/organizations/${row.id}`} variant="secondary" size="sm">
        Detail
      </Button>
      <DeleteOrganizationButton id={row.id} name={row.name} />
    </div>
  );

  return (
    <AdminDataTable
      data={organizations.map((org) => ({
        ...org,
        createdAtSort: org.createdAt.getTime(),
        expirySort: org.subscriptionExpiresAt ? org.subscriptionExpiresAt.getTime() : 0,
      }))}
      emptyMessage="Belum ada organisasi."
      columns={[
        { title: "Organisasi", data: "name" },
        { title: "Langganan", data: "subscriptionStatus" },
        { title: "Masa Berlaku", data: "expirySort", type: "num" },
        { title: "Domain", data: "_count.domains", className: "dt-body-center", width: "80px" },
        { title: "Admin", data: "_count.adminUsers", className: "dt-body-center", width: "80px" },
        { title: "Produk", data: "_count.products", className: "dt-body-center", width: "80px" },
        { title: "Dibuat", data: "createdAtSort", type: "num" },
        { title: "Aksi", data: null, orderable: false, searchable: false, className: "dt-body-right", width: "170px" },
      ]}
      slots={{
        0: renderName,
        1: renderSubscription,
        2: renderExpiry,
        6: renderCreatedAt,
        7: renderActions,
      }}
    />
  );
}
