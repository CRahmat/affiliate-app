"use client";

import { useActionState, useEffect, useState } from "react";
import type { ComponentFormState } from "@/app/platform/(dashboard)/components/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import {
  ComponentCategoryCombobox,
  type ComponentCategoryOption,
} from "@/components/platform/ComponentCategoryCombobox";

type ComponentFormProps = {
  action: (prevState: ComponentFormState, formData: FormData) => Promise<ComponentFormState>;
  submitLabel: string;
  categories: ComponentCategoryOption[];
  onCategoryCreated: (category: ComponentCategoryOption) => void;
  defaultValues?: {
    id?: string;
    name: string;
    categoryId: string;
    placement: "FLEXIBLE" | "HEADER" | "FOOTER";
    description: string;
    thumbnailUrl: string;
    status: "ACTIVE" | "INACTIVE";
  };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: ComponentFormState = {};

export function ComponentForm({
  action,
  submitLabel,
  categories,
  onCategoryCreated,
  defaultValues,
  onSuccess,
  onCancel,
}: ComponentFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const errors = state.fieldErrors ?? {};
  const [categoryId, setCategoryId] = useState(defaultValues?.categoryId ?? "");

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

      <FormField label="Nama Komponen" error={errors.name}>
        <Input name="name" defaultValue={defaultValues?.name} required autoFocus placeholder="mis. Hero Centered" />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Kategori" error={errors.categoryId}>
          <ComponentCategoryCombobox
            name="categoryId"
            categories={categories}
            value={categoryId}
            onChange={setCategoryId}
            onCategoryCreated={onCategoryCreated}
          />
        </FormField>

        <FormField
          label="Penempatan"
          hint="Header/footer hanya bisa dipakai di posisi paling atas/bawah dan tidak bisa dipindah"
          error={errors.placement}
        >
          <Select name="placement" defaultValue={defaultValues?.placement ?? "FLEXIBLE"}>
            <option value="FLEXIBLE">Bebas (section biasa)</option>
            <option value="HEADER">Header (fix di atas)</option>
            <option value="FOOTER">Footer (fix di bawah)</option>
          </Select>
        </FormField>
      </div>

      <FormField label="Deskripsi" error={errors.description}>
        <Textarea
          name="description"
          defaultValue={defaultValues?.description}
          placeholder="Deskripsi singkat komponen ini, ditampilkan pada kartu pemilihan komponen"
        />
      </FormField>

      <FormField label="URL Preview / Thumbnail" error={errors.thumbnailUrl}>
        <Input
          name="thumbnailUrl"
          defaultValue={defaultValues?.thumbnailUrl}
          placeholder="https://... (opsional)"
        />
      </FormField>

      <FormField label="Status" error={errors.status}>
        <Select name="status" defaultValue={defaultValues?.status ?? "ACTIVE"}>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Nonaktif</option>
        </Select>
      </FormField>

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" variant="platform" disabled={pending}>
          {pending ? "Menyimpan..." : submitLabel}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          Batal
        </Button>
      </div>
    </form>
  );
}
