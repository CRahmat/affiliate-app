"use client";

import { useActionState, useEffect } from "react";
import type { RoleFormState } from "@/app/admin/(dashboard)/roles/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

type RoleFormProps = {
  action: (prevState: RoleFormState, formData: FormData) => Promise<RoleFormState>;
  submitLabel: string;
  privileges: { id: string; key: string; label: string }[];
  defaultValues?: { id?: string; name: string; description: string | null; privilegeIds: string[] };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: RoleFormState = {};

export function RoleForm({ action, submitLabel, privileges, defaultValues, onSuccess, onCancel }: RoleFormProps) {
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

      <FormField label="Nama Role" error={errors.name}>
        <Input name="name" defaultValue={defaultValues?.name} required autoFocus placeholder="mis. Editor" />
      </FormField>

      <FormField label="Deskripsi (opsional)" error={errors.description}>
        <Textarea
          name="description"
          defaultValue={defaultValues?.description ?? undefined}
          placeholder="Ringkasan tanggung jawab role ini"
        />
      </FormField>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-ink-700">Menu yang bisa diakses</label>
        {privileges.length === 0 ? (
          <p className="text-xs text-ink-500">Belum ada privilege. Buat dulu di menu Privilege.</p>
        ) : (
          <div className="grid grid-cols-1 gap-2 rounded-xl border border-ink-900/10 bg-canvas-50 p-3 sm:grid-cols-2">
            {privileges.map((privilege) => (
              <label
                key={privilege.id}
                className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm text-ink-700 transition hover:bg-white"
              >
                <input
                  type="checkbox"
                  name="privilegeIds"
                  value={privilege.id}
                  defaultChecked={defaultValues?.privilegeIds.includes(privilege.id)}
                  className="h-4 w-4 rounded border-ink-900/20 text-brand-600 focus:ring-brand-400"
                />
                {privilege.label}
              </label>
            ))}
          </div>
        )}
      </div>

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
