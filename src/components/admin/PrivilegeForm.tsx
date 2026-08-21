"use client";

import { useActionState, useEffect } from "react";
import type { PrivilegeFormState } from "@/app/admin/(dashboard)/privileges/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

type PrivilegeFormProps = {
  action: (prevState: PrivilegeFormState, formData: FormData) => Promise<PrivilegeFormState>;
  submitLabel: string;
  defaultValues?: { id?: string; key: string; label: string };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: PrivilegeFormState = {};

export function PrivilegeForm({ action, submitLabel, defaultValues, onSuccess, onCancel }: PrivilegeFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.success) onSuccess?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.success]);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {defaultValues?.id && <input type="hidden" name="id" value={defaultValues.id} />}

      {state.formError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {state.formError}
        </p>
      )}

      <FormField label="Label Menu" error={errors.label}>
        <Input name="label" defaultValue={defaultValues?.label} required autoFocus placeholder="mis. Laporan Penjualan" />
      </FormField>

      <FormField
        label="Key"
        error={errors.key}
        hint="Kode unik, huruf kecil tanpa spasi. Dipakai kode aplikasi untuk mencocokkan menu — privilege baru tidak otomatis memunculkan menu baru kecuali menunya sudah ada."
      >
        <Input name="key" defaultValue={defaultValues?.key} required placeholder="mis. reports" />
      </FormField>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </form>
  );
}
