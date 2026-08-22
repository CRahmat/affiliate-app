"use client";

import { useActionState, useEffect, useState } from "react";
import type { ProductFormState } from "@/app/admin/(dashboard)/products/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { RepeatableTextList } from "@/components/admin/RepeatableTextList";
import { SpecificationsField } from "@/components/admin/SpecificationsField";
import { PlatformLinksField } from "@/components/admin/PlatformLinksField";

type ProductFormProps = {
  action: (prevState: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  submitLabel: string;
  submitVariant?: "primary" | "platform";
  categories: { id: string; name: string; brandId: string }[];
  platforms: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  defaultValues?: {
    id?: string;
    name: string;
    categoryName: string;
    brandId: string;
    price: number;
    compareAtPrice: number | null;
    badge: string | null;
    imageUrl: string;
    description: string | null;
    images: string[];
    highlights: string[];
    specifications: { label: string; value: string }[];
    platformLinks: { platformId: string; affiliateUrl: string }[];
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
  submitVariant = "primary",
  categories,
  platforms,
  brands,
  defaultValues,
  onSuccess,
  onCancel,
}: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const errors = state.fieldErrors ?? {};
  const [brandId, setBrandId] = useState(defaultValues?.brandId ?? "");
  const brandCategories = categories.filter((cat) => cat.brandId === brandId);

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

      {brands.length === 0 || platforms.length === 0 ? (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700" role="alert">
          Kamu perlu membuat minimal 1 halaman (menu Page) dan 1 platform (menu Platform) sebelum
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

      <FormField label="Page" error={errors.brandId} hint="Menentukan landing page tempat produk ini tampil, sekaligus daftar kategori yang tersedia di bawah.">
        <Select
          name="brandId"
          value={brandId}
          onChange={(e) => setBrandId(e.target.value)}
          required
        >
          <option value="" disabled>
            Pilih page
          </option>
          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </Select>
      </FormField>

      <FormField
        label="Kategori"
        error={errors.categoryName}
        hint={
          brandId
            ? "Ketik nama kategori — kategori baru dibuat otomatis kalau belum ada di halaman ini."
            : "Pilih halaman dulu untuk melihat kategori yang sudah ada."
        }
      >
        <Input
          name="categoryName"
          list="category-suggestions"
          defaultValue={defaultValues?.categoryName}
          required
          disabled={!brandId}
          placeholder={brandId ? "mis. Serum & Treatment" : "Pilih page dulu"}
        />
        <datalist id="category-suggestions">
          {brandCategories.map((cat) => (
            <option key={cat.id} value={cat.name} />
          ))}
        </datalist>
      </FormField>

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

      <FormField
        label="Platform & Link Affiliate"
        error={errors.platformLinks}
        hint="Produk ini bisa dijual di lebih dari 1 platform sekaligus."
      >
        <PlatformLinksField platforms={platforms} defaultValues={defaultValues?.platformLinks} />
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
