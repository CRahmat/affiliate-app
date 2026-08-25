"use client";

import { useActionState, useEffect } from "react";
import type { UserFormState } from "@/app/admin/(dashboard)/users/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type UserFormProps = {
  action: (prevState: UserFormState, formData: FormData) => Promise<UserFormState>;
  submitLabel: string;
  submitVariant?: "primary" | "platform";
  roles: { id: string; name: string }[];
  passwordOptional?: boolean;
  defaultValues?: { id?: string; name: string; email: string; roleId: string };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: UserFormState = {};

export function UserForm({
  action,
  submitLabel,
  submitVariant = "primary",
  roles,
  passwordOptional,
  defaultValues,
  onSuccess,
  onCancel,
}: UserFormProps) {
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

      {roles.length === 0 && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700" role="alert">
          Belum ada role. Buat dulu di menu Role sebelum menambah pengguna.
        </p>
      )}

      <FormField label="Nama" error={errors.name}>
        <Input name="name" defaultValue={defaultValues?.name} required autoFocus />
      </FormField>

      <FormField label="Email" error={errors.email}>
        <Input name="email" type="email" defaultValue={defaultValues?.email} required />
      </FormField>

      <FormField label="Role" error={errors.roleId}>
        <Select name="roleId" defaultValue={defaultValues?.roleId ?? ""} required>
          <option value="" disabled>
            Pilih role
          </option>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        label={`Password${passwordOptional ? " (kosongkan jika tidak diubah)" : ""}`}
        error={errors.password}
      >
        <PasswordInput
          name="password"
          required={!passwordOptional}
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
        />
      </FormField>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" variant={submitVariant} disabled={pending}>
          {pending ? "Menyimpan..." : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </form>
  );
}
