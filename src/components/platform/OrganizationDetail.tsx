"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { SubscriptionStatus } from "@prisma/client";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { SUBSCRIPTION_STATUS_LABEL, SUBSCRIPTION_STATUS_TONE } from "@/lib/subscription";
import {
  renameOrganizationAction,
  addDomainAction,
  removeDomainAction,
  addAdminToOrganizationAction,
  updateSubscriptionAction,
  renewSubscriptionAction,
  impersonateAdminAction,
  type SimpleFormState,
} from "@/app/platform/(dashboard)/organizations/[id]/actions";

type Domain = { id: string; hostname: string };
type AdminUserRow = { id: string; name: string; email: string; lastLoginAt: Date | null };
type Renewal = {
  id: string;
  durationMonths: number;
  previousExpiresAt: Date | null;
  newExpiresAt: Date;
  createdAt: Date;
};

const initialState: SimpleFormState = {};

const DURATION_LABEL: Record<number, string> = {
  1: "1 Bulan",
  3: "3 Bulan",
  6: "6 Bulan",
  12: "1 Tahun",
};

function formatDate(date: Date | null): string {
  if (!date) return "Tanpa batas waktu";
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export function OrganizationDetail({
  organizationId,
  name,
  subscriptionStatus,
  subscriptionExpiresAt,
  subscriptionNotes,
  domains,
  adminUsers,
  renewals,
}: {
  organizationId: string;
  name: string;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiresAt: Date | null;
  subscriptionNotes: string | null;
  domains: Domain[];
  adminUsers: AdminUserRow[];
  renewals: Renewal[];
}) {
  const router = useRouter();

  const boundRename = renameOrganizationAction.bind(null, organizationId);
  const boundAddDomain = addDomainAction.bind(null, organizationId);
  const boundAddAdmin = addAdminToOrganizationAction.bind(null, organizationId);
  const boundUpdateSubscription = updateSubscriptionAction.bind(null, organizationId);
  const boundRenewSubscription = renewSubscriptionAction.bind(null, organizationId);

  const [renameState, renameFormAction, renamePending] = useActionState(boundRename, initialState);
  const [domainState, domainFormAction, domainPending] = useActionState(boundAddDomain, initialState);
  const [adminState, adminFormAction, adminPending] = useActionState(boundAddAdmin, initialState);
  const [subscriptionState, subscriptionFormAction, subscriptionPending] = useActionState(
    boundUpdateSubscription,
    initialState
  );
  const [renewState, renewFormAction, renewPending] = useActionState(boundRenewSubscription, initialState);
  const [showAddAdmin, setShowAddAdmin] = useState(false);
  const [showEditSubscription, setShowEditSubscription] = useState(false);

  useEffect(() => {
    if (domainState.success || adminState.success || subscriptionState.success || renewState.success) {
      router.refresh();
    }
  }, [domainState.success, adminState.success, subscriptionState.success, renewState.success, router]);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/platform/organizations"
        className="flex w-fit items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900"
      >
        <ArrowLeft size={14} /> Kembali ke Organisasi
      </Link>

      <Card className="p-6">
        <h2 className="mb-4 text-lg font-bold text-ink-900">Nama Organisasi</h2>
        <form action={renameFormAction} className="flex flex-wrap items-end gap-3">
          <div className="flex-1">
            <FormField label="Nama" error={renameState.fieldErrors?.name}>
              <Input name="name" defaultValue={name} required />
            </FormField>
          </div>
          <Button type="submit" variant="platform" disabled={renamePending}>
            {renamePending ? "Menyimpan..." : "Simpan"}
          </Button>
        </form>
        {renameState.success && <p className="mt-2 text-sm text-indigo-700">Nama tersimpan.</p>}
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-ink-900">Langganan</h2>
            <Badge tone={SUBSCRIPTION_STATUS_TONE[subscriptionStatus]}>
              {SUBSCRIPTION_STATUS_LABEL[subscriptionStatus]}
            </Badge>
          </div>
          {!showEditSubscription && (
            <Button type="button" variant="secondary" size="sm" onClick={() => setShowEditSubscription(true)}>
              <Pencil size={12} /> Edit
            </Button>
          )}
        </div>

        {!showEditSubscription ? (
          <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-500">Berlaku Sampai</dt>
              <dd className="font-medium text-ink-900">{formatDate(subscriptionExpiresAt)}</dd>
            </div>
            {subscriptionNotes && (
              <div className="sm:col-span-2">
                <dt className="text-ink-500">Catatan</dt>
                <dd className="text-ink-700">{subscriptionNotes}</dd>
              </div>
            )}
          </dl>
        ) : (
          <form action={subscriptionFormAction} className="flex flex-col gap-4">
            {subscriptionState.formError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
                {subscriptionState.formError}
              </p>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Status" error={subscriptionState.fieldErrors?.status}>
                <Select name="status" defaultValue={subscriptionStatus} required>
                  <option value="ACTIVE">Aktif</option>
                  <option value="INACTIVE">Nonaktif</option>
                </Select>
              </FormField>
              <FormField
                label="Berlaku Sampai"
                error={subscriptionState.fieldErrors?.expiresAt}
                hint="Kosongkan kalau tidak ada tanggal jatuh tempo."
              >
                <Input
                  name="expiresAt"
                  type="date"
                  defaultValue={subscriptionExpiresAt ? subscriptionExpiresAt.toISOString().slice(0, 10) : ""}
                />
              </FormField>
            </div>
            <FormField label="Catatan" error={subscriptionState.fieldErrors?.notes}>
              <Textarea
                name="notes"
                defaultValue={subscriptionNotes ?? ""}
                placeholder="Mis. metode & tanggal pembayaran terakhir."
              />
            </FormField>
            {subscriptionState.success && (
              <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700" role="status">
                Langganan tersimpan.
              </p>
            )}
            <div className="flex items-center gap-3">
              <Button type="submit" variant="platform" disabled={subscriptionPending}>
                {subscriptionPending ? "Menyimpan..." : "Simpan Langganan"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowEditSubscription(false)}>
                Tutup
              </Button>
            </div>
          </form>
        )}

        <div className="mt-5 border-t border-ink-900/8 pt-5">
          <h3 className="mb-3 text-sm font-semibold text-ink-900">Perpanjang Langganan</h3>
          <form action={renewFormAction} className="flex flex-wrap items-end gap-3">
            <div className="w-40">
              <FormField label="Durasi" error={renewState.fieldErrors?.durationMonths}>
                <Select name="durationMonths" defaultValue="1" required>
                  <option value="1">1 Bulan</option>
                  <option value="3">3 Bulan</option>
                  <option value="6">6 Bulan</option>
                  <option value="12">1 Tahun</option>
                </Select>
              </FormField>
            </div>
            <Button type="submit" variant="platform" disabled={renewPending}>
              {renewPending ? "Memproses..." : "Perpanjang"}
            </Button>
          </form>
          {renewState.formError && <p className="mt-2 text-sm text-red-600">{renewState.formError}</p>}
          {renewState.success && (
            <p className="mt-2 text-sm text-indigo-700">Langganan diperpanjang & status kembali aktif.</p>
          )}

          <h3 className="mb-2 mt-5 text-sm font-semibold text-ink-900">Riwayat Perpanjangan</h3>
          {renewals.length === 0 ? (
            <p className="text-sm text-ink-500">Belum ada riwayat perpanjangan.</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-ink-900/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-900/8 text-left text-xs font-semibold uppercase tracking-wide text-ink-400">
                    <th className="px-3 py-2 font-semibold">Tanggal Transaksi</th>
                    <th className="px-3 py-2 font-semibold">Durasi</th>
                    <th className="px-3 py-2 font-semibold">Berlaku Sampai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-900/8">
                  {renewals.map((renewal) => (
                    <tr key={renewal.id}>
                      <td className="px-3 py-2 text-ink-600">{formatDate(renewal.createdAt)}</td>
                      <td className="px-3 py-2 text-ink-600">
                        {DURATION_LABEL[renewal.durationMonths] ?? `${renewal.durationMonths} Bulan`}
                      </td>
                      <td className="px-3 py-2 font-medium text-ink-900">{formatDate(renewal.newExpiresAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="mb-1 text-lg font-bold text-ink-900">Domain</h2>
        <p className="mb-4 text-sm text-ink-500">
          Tenant tetap perlu mengarahkan DNS domain mereka ke server ini — menambahkan di sini cuma
          mendaftarkan domain supaya dikenali sistem.
        </p>

        {domains.length > 0 && (
          <ul className="mb-4 flex flex-col gap-2">
            {domains.map((domain) => (
              <li
                key={domain.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-ink-900/8 px-3 py-2"
              >
                <span className="text-sm font-medium text-ink-900">{domain.hostname}</span>
                <form action={removeDomainAction}>
                  <input type="hidden" name="id" value={domain.id} />
                  <input type="hidden" name="organizationId" value={organizationId} />
                  <button
                    type="submit"
                    className="rounded-lg p-1.5 text-red-500 transition hover:bg-red-50"
                    aria-label="Hapus domain"
                  >
                    <Trash2 size={14} />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}

        <form action={domainFormAction} className="flex flex-wrap items-end gap-3">
          <div className="flex-1">
            <FormField label="Tambah Domain" error={domainState.fieldErrors?.hostname}>
              <Input name="hostname" placeholder="tokofashion.com" />
            </FormField>
          </div>
          <Button type="submit" variant="secondary" disabled={domainPending}>
            <Plus size={14} /> {domainPending ? "Menambah..." : "Tambah"}
          </Button>
        </form>
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink-900">Admin Organisasi</h2>
          <Button type="button" variant="secondary" size="sm" onClick={() => setShowAddAdmin((v) => !v)}>
            <Plus size={12} /> Tambah Admin
          </Button>
        </div>

        <ul className="mb-4 flex flex-col gap-2">
          {adminUsers.map((user) => (
            <li key={user.id} className="flex items-center justify-between gap-3 rounded-xl border border-ink-900/8 px-3 py-2">
              <div>
                <p className="text-sm font-medium text-ink-900">{user.name}</p>
                <p className="text-xs text-ink-500">
                  {user.email} ·{" "}
                  {user.lastLoginAt
                    ? `login terakhir ${user.lastLoginAt.toLocaleDateString("id-ID")}`
                    : "belum pernah login"}
                </p>
              </div>
              <form action={impersonateAdminAction}>
                <input type="hidden" name="id" value={user.id} />
                <input type="hidden" name="organizationId" value={organizationId} />
                <Button type="submit" variant="platform" size="sm">
                  Login sebagai Admin
                </Button>
              </form>
            </li>
          ))}
        </ul>

        {showAddAdmin && (
          <form action={adminFormAction} className="flex flex-col gap-4 border-t border-ink-900/8 pt-4">
            {adminState.formError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
                {adminState.formError}
              </p>
            )}
            {adminState.success && (
              <p className="rounded-lg bg-indigo-50 px-3 py-2 text-sm text-indigo-700" role="status">
                Admin baru berhasil ditambahkan.
              </p>
            )}
            <FormField label="Nama" error={adminState.fieldErrors?.adminName}>
              <Input name="adminName" required />
            </FormField>
            <FormField label="Email" error={adminState.fieldErrors?.adminEmail}>
              <Input name="adminEmail" type="email" required />
            </FormField>
            <FormField label="Password" error={adminState.fieldErrors?.adminPassword} hint="Minimal 8 karakter.">
              <PasswordInput name="adminPassword" required />
            </FormField>
            <div className="flex items-center gap-3">
              <Button type="submit" variant="platform" disabled={adminPending}>
                {adminPending ? "Menambah..." : "Tambah Admin"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowAddAdmin(false)}>
                Tutup
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
