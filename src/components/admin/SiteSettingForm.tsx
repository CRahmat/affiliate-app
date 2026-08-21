"use client";

import { useActionState } from "react";
import type { SiteSettingFormState } from "@/app/admin/(dashboard)/settings/actions";
import { updateSiteSettingsAction } from "@/app/admin/(dashboard)/settings/actions";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { HOMEPAGE_TEMPLATES, DEFAULT_HOMEPAGE_TEMPLATE_KEY } from "@/lib/homepageTemplates";

type SiteSettingFormProps = {
  defaultValues: {
    siteName: string;
    tagline: string;
    heroDescription: string;
    footerDescription: string;
    contactWhatsapp: string | null;
    contactEmail: string | null;
    homepageTemplate: string;
  };
};

const initialState: SiteSettingFormState = {};

export function SiteSettingForm({ defaultValues }: SiteSettingFormProps) {
  const [state, formAction, pending] = useActionState(updateSiteSettingsAction, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <Card className="max-w-2xl p-6">
      <form action={formAction} className="flex flex-col gap-5">
        {state.success && (
          <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700" role="status">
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

        <FormField
          label="Template Homepage"
          error={errors.homepageTemplate}
          hint="Preview Showcase bisa dilihat dulu di /beranda/showcase sebelum diaktifkan."
        >
          <Select name="homepageTemplate" defaultValue={defaultValues.homepageTemplate ?? DEFAULT_HOMEPAGE_TEMPLATE_KEY}>
            {HOMEPAGE_TEMPLATES.map((template) => (
              <option key={template.key} value={template.key}>
                {template.label}
              </option>
            ))}
          </Select>
        </FormField>

        <div className="pt-2">
          <Button type="submit" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan Pengaturan"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
