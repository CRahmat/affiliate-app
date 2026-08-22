import type { SubscriptionStatus } from "@prisma/client";
import { DeleteOrganizationButton } from "@/components/platform/DeleteOrganizationButton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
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

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-sm shadow-ink-900/5">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
              <th className="px-5 py-3 font-semibold">Organisasi</th>
              <th className="px-5 py-3 font-semibold">Langganan</th>
              <th className="px-5 py-3 font-semibold">Masa Berlaku</th>
              <th className="px-5 py-3 font-semibold">Domain</th>
              <th className="px-5 py-3 font-semibold">Admin</th>
              <th className="px-5 py-3 font-semibold">Produk</th>
              <th className="px-5 py-3 font-semibold">Dibuat</th>
              <th className="px-5 py-3 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-900/8">
            {organizations.map((org) => {
              const expiry = getExpiryBadge(org.subscriptionExpiresAt, org.subscriptionStatus);
              return (
              <tr key={org.id} className="transition hover:bg-canvas-50">
                <td className="px-5 py-3">
                  <span className="font-medium text-ink-900">{org.name}</span>
                </td>
                <td className="px-5 py-3">
                  <Badge tone={SUBSCRIPTION_STATUS_TONE[org.subscriptionStatus]}>
                    {SUBSCRIPTION_STATUS_LABEL[org.subscriptionStatus]}
                  </Badge>
                </td>
                <td className="px-5 py-3">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${expiry.className}`}>
                    {expiry.label}
                  </span>
                </td>
                <td className="px-5 py-3 text-ink-600">{org._count.domains}</td>
                <td className="px-5 py-3 text-ink-600">{org._count.adminUsers}</td>
                <td className="px-5 py-3 text-ink-600">{org._count.products}</td>
                <td className="px-5 py-3 text-ink-600">
                  {org.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-5 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button href={`/platform/organizations/${org.id}`} variant="secondary" size="sm">
                      Detail
                    </Button>
                    <DeleteOrganizationButton id={org.id} name={org.name} />
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
