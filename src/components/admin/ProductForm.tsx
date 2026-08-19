"use client";

import Link from "next/link";
import { useActionState, type ReactNode } from "react";
import { PLATFORM_OPTIONS } from "@/lib/validation";
import type { ProductFormState } from "@/app/admin/actions";

type ProductFormProps = {
  action: (prevState: ProductFormState, formData: FormData) => Promise<ProductFormState>;
  submitLabel: string;
  defaultValues?: {
    id?: string;
    name: string;
    category: string;
    platform: string;
    price: number;
    compareAtPrice: number | null;
    badge: string | null;
    imageUrl: string;
    affiliateUrl: string;
  };
};

const initialState: ProductFormState = {};
const inputClass =
  "w-full rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-ink-900 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

export function ProductForm({ action, submitLabel, defaultValues }: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex max-w-2xl flex-col gap-5">
      {defaultValues?.id && <input type="hidden" name="id" value={defaultValues.id} />}

      {state.formError && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {state.formError}
        </p>
      )}

      <Field label="Nama Produk" error={errors.name}>
        <input
          name="name"
          defaultValue={defaultValues?.name}
          required
          className={inputClass}
          placeholder="mis. Serum Niacinamide 10% + Zinc 30ml"
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Kategori" error={errors.category}>
          <input
            name="category"
            defaultValue={defaultValues?.category}
            required
            className={inputClass}
            placeholder="mis. Skincare"
          />
        </Field>
        <Field label="Platform" error={errors.platform}>
          <select
            name="platform"
            defaultValue={defaultValues?.platform ?? "SHOPEE"}
            required
            className={inputClass}
          >
            {PLATFORM_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Harga (Rp)" error={errors.price}>
          <input
            name="price"
            type="number"
            min={1}
            step={1}
            defaultValue={defaultValues?.price}
            required
            className={inputClass}
            placeholder="39000"
          />
        </Field>
        <Field label="Harga Coret (opsional)" error={errors.compareAtPrice}>
          <input
            name="compareAtPrice"
            type="number"
            min={1}
            step={1}
            defaultValue={defaultValues?.compareAtPrice ?? undefined}
            className={inputClass}
            placeholder="65000"
          />
        </Field>
      </div>

      <Field label="Badge / Label (opsional)" error={errors.badge}>
        <input
          name="badge"
          defaultValue={defaultValues?.badge ?? undefined}
          className={inputClass}
          placeholder="mis. Terlaris, Diskon, Baru"
        />
      </Field>

      <Field label="URL Gambar Produk" error={errors.imageUrl}>
        <input
          name="imageUrl"
          type="url"
          defaultValue={defaultValues?.imageUrl}
          required
          className={inputClass}
          placeholder="https://..."
        />
      </Field>

      <Field label="Link Affiliate" error={errors.affiliateUrl}>
        <input
          name="affiliateUrl"
          type="url"
          defaultValue={defaultValues?.affiliateUrl}
          required
          className={inputClass}
          placeholder="https://shopee.co.id/... atau https://shop.tiktok.com/..."
        />
      </Field>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : submitLabel}
        </button>
        <Link
          href="/admin"
          className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink-500 transition hover:text-ink-900"
        >
          Batal
        </Link>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-ink-700">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
