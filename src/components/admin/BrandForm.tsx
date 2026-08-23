"use client";

import { useActionState, useEffect } from "react";
import type { BrandFormState } from "@/app/admin/(dashboard)/pages/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { DEFAULT_THEME_KEY } from "@/lib/categoryThemeConstants";

type BrandFormProps = {
  action: (prevState: BrandFormState, formData: FormData) => Promise<BrandFormState>;
  submitLabel: string;
  submitVariant?: "primary" | "platform";
  themes: { key: string; label: string }[];
  defaultValues?: {
    id?: string;
    name: string;
    logoUrl?: string | null;
    themeKey?: string;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: BrandFormState = {};

export function BrandForm({
  action,
  submitLabel,
  submitVariant = "primary",
  themes,
  defaultValues,
  onSuccess,
  onCancel,
}: BrandFormProps) {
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

      <FormField label="Nama Page" error={errors.name}>
        <Input name="name" defaultValue={defaultValues?.name} required placeholder="mis. Glow Lab" autoFocus />
      </FormField>

      <FormField label="URL Logo (opsional)" error={errors.logoUrl}>
        <Input name="logoUrl" type="url" defaultValue={defaultValues?.logoUrl ?? undefined} placeholder="https://..." />
      </FormField>

      <FormField
        label="Tema Warna"
        error={errors.themeKey}
        hint="Menentukan aksen warna di landing page halaman ini."
      >
        <Select name="themeKey" defaultValue={defaultValues?.themeKey ?? DEFAULT_THEME_KEY}>
          {themes.map((theme) => (
            <option key={theme.key} value={theme.key}>
              {theme.label}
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
