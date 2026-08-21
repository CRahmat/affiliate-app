"use client";

import { useActionState, useEffect } from "react";
import type { CategoryFormState } from "@/app/admin/(dashboard)/categories/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { PRODUCT_TEMPLATES, DEFAULT_TEMPLATE_KEY } from "@/lib/productTemplates";
import { CATEGORY_THEMES, DEFAULT_THEME_KEY } from "@/lib/categoryThemes";

type CategoryFormProps = {
  action: (prevState: CategoryFormState, formData: FormData) => Promise<CategoryFormState>;
  submitLabel: string;
  defaultValues?: { id?: string; name: string; detailTemplate?: string; themeKey?: string };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: CategoryFormState = {};

export function CategoryForm({ action, submitLabel, defaultValues, onSuccess, onCancel }: CategoryFormProps) {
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

      <FormField label="Nama Kategori" error={errors.name}>
        <Input name="name" defaultValue={defaultValues?.name} required placeholder="mis. Skincare" autoFocus />
      </FormField>

      <FormField
        label="Template Halaman Detail"
        error={errors.detailTemplate}
        hint="Menentukan tampilan halaman detail untuk semua produk di kategori ini."
      >
        <Select name="detailTemplate" defaultValue={defaultValues?.detailTemplate ?? DEFAULT_TEMPLATE_KEY}>
          {PRODUCT_TEMPLATES.map((template) => (
            <option key={template.key} value={template.key}>
              {template.label}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        label="Tema Warna"
        error={errors.themeKey}
        hint="Menentukan aksen warna kartu produk & halaman detail untuk kategori ini."
      >
        <Select name="themeKey" defaultValue={defaultValues?.themeKey ?? DEFAULT_THEME_KEY}>
          {CATEGORY_THEMES.map((theme) => (
            <option key={theme.key} value={theme.key}>
              {theme.label}
            </option>
          ))}
        </Select>
        <div className="mt-2 flex flex-wrap gap-2">
          {CATEGORY_THEMES.map((theme) => (
            <span
              key={theme.key}
              className="flex items-center gap-1.5 rounded-full border border-ink-900/10 bg-white px-2 py-1 text-[10px] text-ink-500"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: theme.accent }}
                aria-hidden
              />
              {theme.label}
            </span>
          ))}
        </div>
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
