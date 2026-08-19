import { z } from "zod";

export const PLATFORM_OPTIONS = [
  { value: "SHOPEE", label: "Shopee" },
  { value: "TIKTOK_SHOP", label: "TikTok Shop" },
] as const;

function emptyToUndefined(value: FormDataEntryValue | null): string | undefined {
  const str = (value ?? "").toString().trim();
  return str === "" ? undefined : str;
}

export function productFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    category: emptyToUndefined(formData.get("category")),
    platform: emptyToUndefined(formData.get("platform")),
    price: emptyToUndefined(formData.get("price")),
    compareAtPrice: emptyToUndefined(formData.get("compareAtPrice")),
    badge: emptyToUndefined(formData.get("badge")),
    imageUrl: emptyToUndefined(formData.get("imageUrl")),
    affiliateUrl: emptyToUndefined(formData.get("affiliateUrl")),
  };
}

function priceField(label: string) {
  return z
    .string({ error: `${label} wajib diisi` })
    .transform((val, ctx) => {
      const n = Number(val);
      if (!Number.isFinite(n) || n <= 0) {
        ctx.addIssue({ code: "custom", message: `${label} harus berupa angka lebih dari 0` });
        return z.NEVER;
      }
      return Math.round(n);
    });
}

export const productSchema = z.object({
  name: z
    .string({ error: "Nama produk wajib diisi" })
    .trim()
    .min(3, "Nama produk minimal 3 karakter")
    .max(200, "Nama produk maksimal 200 karakter"),
  category: z
    .string({ error: "Kategori wajib diisi" })
    .trim()
    .min(2, "Kategori minimal 2 karakter")
    .max(60, "Kategori maksimal 60 karakter"),
  platform: z.enum(["SHOPEE", "TIKTOK_SHOP"], { error: "Pilih platform" }),
  price: priceField("Harga"),
  compareAtPrice: z
    .string()
    .optional()
    .transform((val, ctx) => {
      if (val === undefined) return null;
      const n = Number(val);
      if (!Number.isFinite(n) || n <= 0) {
        ctx.addIssue({ code: "custom", message: "Harga coret harus berupa angka lebih dari 0" });
        return z.NEVER;
      }
      return Math.round(n);
    }),
  badge: z
    .string()
    .optional()
    .transform((v) => v ?? null),
  imageUrl: z
    .string({ error: "URL gambar wajib diisi" })
    .trim()
    .url("URL gambar tidak valid"),
  affiliateUrl: z
    .string({ error: "Link affiliate wajib diisi" })
    .trim()
    .url("Link affiliate tidak valid"),
});

export type ProductInput = z.infer<typeof productSchema>;

export function flattenZodError(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}
