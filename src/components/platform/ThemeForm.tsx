"use client";

import { useActionState, useEffect, useState } from "react";
import type { ThemeFormState } from "@/app/platform/(dashboard)/themes/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type ThemeFormProps = {
  action: (prevState: ThemeFormState, formData: FormData) => Promise<ThemeFormState>;
  submitLabel: string;
  defaultValues?: {
    id?: string;
    label: string;
    mode: "LIGHT" | "DARK";
    accent: string;
    accentSoft: string;
    band: string;
    bandText: string;
  };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: ThemeFormState = {};

function ColorField({
  name,
  label,
  defaultValue,
  error,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  error?: string;
}) {
  const [value, setValue] = useState(defaultValue ?? "#000000");

  return (
    <FormField label={label} error={error}>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000"}
          onChange={(e) => setValue(e.target.value)}
          aria-label={label}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-ink-900/10 bg-white p-1"
        />
        <input
          type="text"
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="#558b2f"
          className="w-full rounded-xl border border-ink-900/10 bg-white px-3 py-2.5 font-mono text-[12px] text-ink-900 shadow-sm shadow-ink-900/[0.02] outline-none transition placeholder:text-ink-400 hover:border-ink-900/15 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
      </div>
    </FormField>
  );
}

export function ThemeForm({ action, submitLabel, defaultValues, onSuccess, onCancel }: ThemeFormProps) {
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

      <FormField label="Nama Tema" error={errors.label}>
        <Input
          name="label"
          defaultValue={defaultValues?.label}
          required
          autoFocus
          placeholder="mis. Midnight Tech"
        />
      </FormField>

      <FormField label="Mode" error={errors.mode}>
        <Select name="mode" defaultValue={defaultValues?.mode ?? "LIGHT"}>
          <option value="LIGHT">Terang</option>
          <option value="DARK">Gelap</option>
        </Select>
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ColorField name="accent" label="Warna Aksen" defaultValue={defaultValues?.accent} error={errors.accent} />
        <ColorField
          name="accentSoft"
          label="Warna Aksen Lembut"
          defaultValue={defaultValues?.accentSoft}
          error={errors.accentSoft}
        />
        <ColorField name="band" label="Warna Band" defaultValue={defaultValues?.band} error={errors.band} />
        <ColorField
          name="bandText"
          label="Warna Teks Band"
          defaultValue={defaultValues?.bandText}
          error={errors.bandText}
        />
      </div>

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
