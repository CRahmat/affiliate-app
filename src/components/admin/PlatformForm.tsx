"use client";

import { useActionState, useEffect } from "react";
import type { PlatformFormState } from "@/app/admin/(dashboard)/platforms/actions";
import { PLATFORM_COLOR_OPTIONS } from "@/lib/platformColors";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type PlatformFormProps = {
  action: (prevState: PlatformFormState, formData: FormData) => Promise<PlatformFormState>;
  submitLabel: string;
  submitVariant?: "primary" | "platform";
  defaultValues?: { id?: string; name: string; color: string };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: PlatformFormState = {};

export function PlatformForm({
  action,
  submitLabel,
  submitVariant = "primary",
  defaultValues,
  onSuccess,
  onCancel,
}: PlatformFormProps) {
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

      <FormField label="Nama Platform" error={errors.name}>
        <Input
          name="name"
          defaultValue={defaultValues?.name}
          required
          autoFocus
          placeholder="mis. Shopee, TikTok Shop, Tokopedia"
        />
      </FormField>

      <FormField label="Warna Badge" error={errors.color}>
        <Select name="color" defaultValue={defaultValues?.color ?? "orange"}>
          {PLATFORM_COLOR_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </Select>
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
