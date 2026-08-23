"use client";

import { useActionState } from "react";
import type { SiteSettingFormState } from "@/app/admin/(dashboard)/settings/actions";
import { updateSiteSettingsAction } from "@/app/admin/(dashboard)/settings/actions";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

type SiteSettingFormProps = {
  defaultValues: {
    siteName: string;
    tagline: string;
    heroDescription: string;
    footerDescription: string;
    contactWhatsapp: string | null;
    contactEmail: string | null;
    contactAddress?: string | null;
    homeTheme?: string;
  };
  action?: (prevState: SiteSettingFormState, formData: FormData) => Promise<SiteSettingFormState>;
  theme?: "tenant" | "platform";
};

const initialState: SiteSettingFormState = {};

export function SiteSettingForm({
  defaultValues,
  action = updateSiteSettingsAction,
  theme = "tenant",
}: SiteSettingFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const errors = state.fieldErrors ?? {};
  const buttonVariant = theme === "platform" ? "platform" : "primary";
  const successClass = theme === "platform" ? "bg-indigo-50 text-indigo-700" : "bg-brand-50 text-brand-700";

  return (
    <Card className="max-w-2xl p-6">
      <form action={formAction} className="flex flex-col gap-5">
        {state.success && (
          <p className={`rounded-lg px-3 py-2 text-sm ${successClass}`} role="status">
            Pengaturan berhasil disimpan.
          </p>
        )}
        {state.formError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
            {state.formError}
          </p>
        )}

        <FormField label="Nama Situs" error={errors.siteName}>
          <Input name="siteName" defaultValue={defaultValues.siteName} required />
        </FormField>

        <FormField label="Tagline" error={errors.tagline}>
          <Input name="tagline" defaultValue={defaultValues.tagline} required />
        </FormField>

        <FormField
          label="Deskripsi Hero"
          error={errors.heroDescription}
          hint="Tampil di bawah judul pada header halaman katalog."
        >
          <Textarea name="heroDescription" defaultValue={defaultValues.heroDescription} required />
        </FormField>

        <FormField label="Deskripsi Footer" error={errors.footerDescription}>
          <Textarea name="footerDescription" defaultValue={defaultValues.footerDescription} required />
        </FormField>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="WhatsApp Kontak (opsional)" error={errors.contactWhatsapp}>
            <Input
              name="contactWhatsapp"
              defaultValue={defaultValues.contactWhatsapp ?? undefined}
              placeholder="6281234567890"
            />
          </FormField>
          <FormField label="Email Kontak (opsional)" error={errors.contactEmail}>
            <Input
              name="contactEmail"
              type="email"
              defaultValue={defaultValues.contactEmail ?? undefined}
              placeholder="halo@tokoku.com"
            />
          </FormField>
        </div>

        <FormField label="Alamat Kontak (opsional)" error={errors.contactAddress}>
          <Input
            name="contactAddress"
            defaultValue={defaultValues.contactAddress ?? undefined}
            placeholder="Jl. Contoh No. 1, Kota"
          />
        </FormField>

        {theme === "tenant" && (
          <FormField
            label="Tema Homepage"
            error={errors.homeTheme}
            hint="Menentukan tampilan halaman utama (/) situs publik."
          >
            <Select name="homeTheme" defaultValue={defaultValues.homeTheme ?? "furniture"}>
              <option value="furniture">Furniture — katalog lintas merek</option>
              <option value="sarab">Sarab — restoran/fast food</option>
            </Select>
          </FormField>
        )}

        <div className="pt-2">
          <Button type="submit" variant={buttonVariant} disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
