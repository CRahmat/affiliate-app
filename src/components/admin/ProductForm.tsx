"use client";

import { useActionState, useEffect } from "react";
import type { ProductFormState } from "@/app/admin/(dashboard)/products/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { RepeatableTextList } from "@/components/admin/RepeatableTextList";
import { SpecificationsField } from "@/components/admin/SpecificationsField";

type ProductFormProps = {
  action: (prevState: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  submitLabel: string;
  categories: { id: string; name: string }[];
  platforms: { id: string; name: string }[];
  defaultValues?: {
    id?: string;
    name: string;
    categoryId: string;
    platformId: string;
    price: number;
    compareAtPrice: number | null;
    badge: string | null;
    imageUrl: string;
    affiliateUrl: string;
    description: string | null;
    images: string[];
    highlights: string[];
    specifications: { label: string; value: string }[];
  };
  onSuccess?: () => void;
  onCancel?: () => void;
};

const initialState: ProductFormState = {};

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-400">{children}</h3>
  );
}

export function ProductForm({
  action,
  submitLabel,
  categories,
  platforms,
  defaultValues,
  onSuccess,
  onCancel,
}: ProductFormProps) {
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

      {categories.length === 0 || platforms.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700" role="alert">
          Kamu perlu membuat minimal 1 kategori (menu Kategori) dan 1 platform (menu Platform) sebelum
          menambah produk.
        </p>
      ) : null}

      <SectionHeading>Informasi Dasar</SectionHeading>

      <FormField label="Nama Produk" error={errors.name}>
        <Input
          name="name"
          defaultValue={defaultValues?.name}
          required
          autoFocus
          placeholder="mis. Serum Niacinamide 10% + Zinc 30ml"
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Kategori" error={errors.categoryId}>
          <Select name="categoryId" defaultValue={defaultValues?.categoryId ?? ""} required>
            <option value="" disabled>
              Pilih kategori
            </option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Platform" error={errors.platformId}>
          <Select name="platformId" defaultValue={defaultValues?.platformId ?? ""} required>
            <option value="" disabled>
              Pilih platform
            </option>
            {platforms.map((platform) => (
              <option key={platform.id} value={platform.id}>
                {platform.name}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label="Harga (Rp)" error={errors.price}>
          <Input
            name="price"
            type="number"
            min={1}
            step={1}
            defaultValue={defaultValues?.price}
            required
            placeholder="39000"
          />
        </FormField>
        <FormField label="Harga Coret (opsional)" error={errors.compareAtPrice}>
          <Input
            name="compareAtPrice"
            type="number"
            min={1}
            step={1}
            defaultValue={defaultValues?.compareAtPrice ?? undefined}
            placeholder="65000"
          />
        </FormField>
      </div>

      <FormField label="Badge / Label (opsional)" error={errors.badge}>
        <Input name="badge" defaultValue={defaultValues?.badge ?? undefined} placeholder="mis. Terlaris, Diskon, Baru" />
      </FormField>

      <FormField label="URL Gambar Utama (Cover)" error={errors.imageUrl}>
        <Input
          name="imageUrl"
          type="url"
          defaultValue={defaultValues?.imageUrl}
          required
          placeholder="https://..."
        />
      </FormField>

      <FormField label="Link Affiliate" error={errors.affiliateUrl}>
        <Input
          name="affiliateUrl"
          type="url"
          defaultValue={defaultValues?.affiliateUrl}
          required
          placeholder="https://shopee.co.id/... atau https://shop.tiktok.com/..."
        />
      </FormField>

      <SectionHeading>Foto Tambahan (Galeri / Carousel)</SectionHeading>
      <FormField label="Foto Galeri" error={errors.images} hint="Ditampilkan sebagai carousel di halaman detail, selain foto cover di atas.">
        <RepeatableTextList
          name="images"
          type="url"
          defaultValues={defaultValues?.images}
          placeholder="https://..."
          addLabel="Tambah Foto"
        />
      </FormField>

      <SectionHeading>Deskripsi & Highlight</SectionHeading>
      <FormField label="Deskripsi Produk" error={errors.description}>
        <Textarea
          name="description"
          defaultValue={defaultValues?.description ?? undefined}
          rows={5}
          placeholder="Ceritakan detail produk seperti di marketplace: bahan, manfaat, cara pakai, dll."
        />
      </FormField>
      <FormField label="Highlight / Kenapa Pilih Produk Ini" error={errors.highlights}>
        <RepeatableTextList
          name="highlights"
          defaultValues={defaultValues?.highlights}
          placeholder="mis. Bebas paraben, aman untuk kulit sensitif"
          addLabel="Tambah Highlight"
        />
      </FormField>

      <SectionHeading>Spesifikasi</SectionHeading>
      <FormField label="Tabel Spesifikasi" error={errors.specifications}>
        <SpecificationsField defaultValues={defaultValues?.specifications} />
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
