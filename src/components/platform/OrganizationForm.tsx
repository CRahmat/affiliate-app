"use client";

import { useActionState, useEffect } from "react";
import type { OrganizationFormState } from "@/app/platform/(dashboard)/organizations/actions";
import { createOrganizationAction } from "@/app/platform/(dashboard)/organizations/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";

const initialState: OrganizationFormState = {};

export function OrganizationForm({
  onSuccess,
  onCancel,
}: {
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState(createOrganizationAction, initialState);
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.success) onSuccess?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.formError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {state.formError}
        </p>
      )}

      <FormField label="Nama Organisasi" error={errors.name}>
        <Input name="name" required autoFocus placeholder="mis. Toko Fashion Kita" />
      </FormField>

      <FormField
        label="Domain Awal (opsional)"
        error={errors.domain}
        hint="Bisa ditambah/diubah nanti di halaman detail organisasi. Tenant tetap perlu mengarahkan DNS domain mereka ke sini."
      >
        <Input name="domain" placeholder="tokofashion.com" />
      </FormField>

      <FormField label="Nama Admin Pertama" error={errors.adminName}>
        <Input name="adminName" required placeholder="mis. Budi Santoso" />
      </FormField>

      <FormField label="Email Admin Pertama" error={errors.adminEmail}>
        <Input name="adminEmail" type="email" required placeholder="admin@tokofashion.com" />
      </FormField>

      <FormField label="Password Admin Pertama" error={errors.adminPassword} hint="Minimal 8 karakter.">
        <PasswordInput name="adminPassword" required placeholder="••••••••" />
      </FormField>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" variant="platform" disabled={pending}>
          {pending ? "Membuat..." : "Buat Organisasi"}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </form>
  );
}
