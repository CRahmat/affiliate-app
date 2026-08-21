import { z } from "zod";
import { PLATFORM_COLOR_OPTIONS } from "@/lib/platformColors";
import { PRODUCT_TEMPLATES } from "@/lib/productTemplates";
import { CATEGORY_THEMES } from "@/lib/categoryThemes";
import { HOMEPAGE_TEMPLATES } from "@/lib/homepageTemplates";

function emptyToUndefined(value: FormDataEntryValue | null): string | undefined {
  const str = (value ?? "").toString().trim();
  return str === "" ? undefined : str;
}

export function flattenZodError(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

function stringList(formData: FormData, name: string): string[] {
  return formData
    .getAll(name)
    .map((v) => v.toString().trim())
    .filter((v) => v !== "");
}

function priceField(label: string) {
  return z.string({ error: `${label} wajib diisi` }).transform((val, ctx) => {
    const n = Number(val);
    if (!Number.isFinite(n) || n <= 0) {
      ctx.addIssue({ code: "custom", message: `${label} harus berupa angka lebih dari 0` });
      return z.NEVER;
    }
    return Math.round(n);
  });
}

// ---------- Login ----------

export const loginSchema = z.object({
  email: z.string({ error: "Email wajib diisi" }).trim().email("Email tidak valid"),
  password: z.string({ error: "Password wajib diisi" }).min(1, "Password wajib diisi"),
});

// ---------- Product ----------

export function productFormDataToInput(formData: FormData) {
  const specLabels = formData.getAll("specLabels").map((v) => v.toString().trim());
  const specValues = formData.getAll("specValues").map((v) => v.toString().trim());
  const specifications = specLabels
    .map((label, i) => ({ label, value: specValues[i] ?? "" }))
    .filter((row) => row.label !== "" && row.value !== "");

  return {
    name: emptyToUndefined(formData.get("name")),
    categoryId: emptyToUndefined(formData.get("categoryId")),
    platformId: emptyToUndefined(formData.get("platformId")),
    price: emptyToUndefined(formData.get("price")),
    compareAtPrice: emptyToUndefined(formData.get("compareAtPrice")),
    badge: emptyToUndefined(formData.get("badge")),
    imageUrl: emptyToUndefined(formData.get("imageUrl")),
    affiliateUrl: emptyToUndefined(formData.get("affiliateUrl")),
    description: emptyToUndefined(formData.get("description")),
    images: stringList(formData, "images").slice(0, 8),
    highlights: stringList(formData, "highlights").slice(0, 10),
    specifications: specifications.slice(0, 20),
  };
}

export const productSchema = z.object({
  name: z
    .string({ error: "Nama produk wajib diisi" })
    .trim()
    .min(3, "Nama produk minimal 3 karakter")
    .max(200, "Nama produk maksimal 200 karakter"),
  categoryId: z.string({ error: "Pilih kategori" }).min(1, "Pilih kategori"),
  platformId: z.string({ error: "Pilih platform" }).min(1, "Pilih platform"),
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
  description: z
    .string()
    .max(5000, "Deskripsi maksimal 5000 karakter")
    .optional()
    .transform((v) => v ?? null),
  images: z.array(z.string().trim().url("Salah satu URL foto tidak valid")).default([]),
  highlights: z.array(z.string().trim().max(140, "Highlight maksimal 140 karakter")).default([]),
  specifications: z
    .array(
      z.object({
        label: z.string().trim().max(60, "Label spesifikasi maksimal 60 karakter"),
        value: z.string().trim().max(200, "Nilai spesifikasi maksimal 200 karakter"),
      })
    )
    .default([]),
});

export type ProductInput = z.infer<typeof productSchema>;

// ---------- Product review ----------

export function reviewFormDataToInput(formData: FormData) {
  return {
    reviewerName: emptyToUndefined(formData.get("reviewerName")),
    rating: emptyToUndefined(formData.get("rating")),
    comment: emptyToUndefined(formData.get("comment")),
  };
}

export const reviewSchema = z.object({
  reviewerName: z
    .string({ error: "Nama reviewer wajib diisi" })
    .trim()
    .min(2, "Nama reviewer minimal 2 karakter")
    .max(80, "Nama reviewer maksimal 80 karakter"),
  rating: z
    .string({ error: "Rating wajib diisi" })
    .transform((val, ctx) => {
      const n = Number(val);
      if (!Number.isInteger(n) || n < 1 || n > 5) {
        ctx.addIssue({ code: "custom", message: "Rating harus 1-5" });
        return z.NEVER;
      }
      return n;
    }),
  comment: z
    .string({ error: "Komentar wajib diisi" })
    .trim()
    .min(5, "Komentar minimal 5 karakter")
    .max(1000, "Komentar maksimal 1000 karakter"),
});

// ---------- Category ----------

const productTemplateValues = PRODUCT_TEMPLATES.map((t) => t.key) as [string, ...string[]];
const categoryThemeValues = CATEGORY_THEMES.map((t) => t.key) as [string, ...string[]];

export function categoryFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    detailTemplate: emptyToUndefined(formData.get("detailTemplate")),
    themeKey: emptyToUndefined(formData.get("themeKey")),
  };
}

export const categorySchema = z.object({
  name: z
    .string({ error: "Nama kategori wajib diisi" })
    .trim()
    .min(2, "Nama kategori minimal 2 karakter")
    .max(60, "Nama kategori maksimal 60 karakter"),
  detailTemplate: z.enum(productTemplateValues).default("standard"),
  themeKey: z.enum(categoryThemeValues).default("fresh-green"),
});

// ---------- Platform ----------

const platformColorValues = PLATFORM_COLOR_OPTIONS.map((opt) => opt.value) as [string, ...string[]];

export function platformFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    color: emptyToUndefined(formData.get("color")),
  };
}

export const platformSchema = z.object({
  name: z
    .string({ error: "Nama platform wajib diisi" })
    .trim()
    .min(2, "Nama platform minimal 2 karakter")
    .max(60, "Nama platform maksimal 60 karakter"),
  color: z.enum(platformColorValues, { error: "Pilih warna badge" }),
});

// ---------- Site settings ----------

const homepageTemplateValues = HOMEPAGE_TEMPLATES.map((t) => t.key) as [string, ...string[]];

export function siteSettingFormDataToInput(formData: FormData) {
  return {
    siteName: emptyToUndefined(formData.get("siteName")),
    tagline: emptyToUndefined(formData.get("tagline")),
    heroDescription: emptyToUndefined(formData.get("heroDescription")),
    footerDescription: emptyToUndefined(formData.get("footerDescription")),
    contactWhatsapp: emptyToUndefined(formData.get("contactWhatsapp")),
    contactEmail: emptyToUndefined(formData.get("contactEmail")),
    homepageTemplate: emptyToUndefined(formData.get("homepageTemplate")),
  };
}

export const siteSettingSchema = z.object({
  siteName: z
    .string({ error: "Nama situs wajib diisi" })
    .trim()
    .min(2, "Nama situs minimal 2 karakter")
    .max(80, "Nama situs maksimal 80 karakter"),
  tagline: z
    .string({ error: "Tagline wajib diisi" })
    .trim()
    .min(2, "Tagline minimal 2 karakter")
    .max(120, "Tagline maksimal 120 karakter"),
  heroDescription: z
    .string({ error: "Deskripsi hero wajib diisi" })
    .trim()
    .min(10, "Deskripsi hero minimal 10 karakter")
    .max(400, "Deskripsi hero maksimal 400 karakter"),
  footerDescription: z
    .string({ error: "Deskripsi footer wajib diisi" })
    .trim()
    .min(10, "Deskripsi footer minimal 10 karakter")
    .max(600, "Deskripsi footer maksimal 600 karakter"),
  contactWhatsapp: z
    .string()
    .optional()
    .transform((v) => v ?? null),
  contactEmail: z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (!v) return null;
      if (!z.email().safeParse(v).success) {
        ctx.addIssue({ code: "custom", message: "Email tidak valid" });
        return z.NEVER;
      }
      return v;
    }),
  homepageTemplate: z.enum(homepageTemplateValues).default("minimal"),
});

// ---------- Admin user ----------

export function userFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    email: emptyToUndefined(formData.get("email")),
    roleId: emptyToUndefined(formData.get("roleId")),
    password: emptyToUndefined(formData.get("password")),
  };
}

export const userCreateSchema = z.object({
  name: z.string({ error: "Nama wajib diisi" }).trim().min(2, "Nama minimal 2 karakter"),
  email: z.string({ error: "Email wajib diisi" }).trim().email("Email tidak valid"),
  roleId: z.string({ error: "Pilih role" }).min(1, "Pilih role"),
  password: z
    .string({ error: "Password wajib diisi" })
    .min(8, "Password minimal 8 karakter"),
});

export const userUpdateSchema = z.object({
  name: z.string({ error: "Nama wajib diisi" }).trim().min(2, "Nama minimal 2 karakter"),
  email: z.string({ error: "Email wajib diisi" }).trim().email("Email tidak valid"),
  roleId: z.string({ error: "Pilih role" }).min(1, "Pilih role"),
  password: z
    .string()
    .optional()
    .transform((val, ctx) => {
      if (!val) return undefined;
      if (val.length < 8) {
        ctx.addIssue({ code: "custom", message: "Password minimal 8 karakter" });
        return z.NEVER;
      }
      return val;
    }),
});

// ---------- Role ----------

export function roleFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    description: emptyToUndefined(formData.get("description")),
    privilegeIds: formData.getAll("privilegeIds").map(String),
  };
}

export const roleSchema = z.object({
  name: z
    .string({ error: "Nama role wajib diisi" })
    .trim()
    .min(2, "Nama role minimal 2 karakter")
    .max(60, "Nama role maksimal 60 karakter"),
  description: z
    .string()
    .optional()
    .transform((v) => v ?? null),
  privilegeIds: z.array(z.string()).default([]),
});

// ---------- Privilege ----------

export function privilegeFormDataToInput(formData: FormData) {
  return {
    key: emptyToUndefined(formData.get("key")),
    label: emptyToUndefined(formData.get("label")),
  };
}

export const privilegeSchema = z.object({
  key: z
    .string({ error: "Key wajib diisi" })
    .trim()
    .toLowerCase()
    .min(2, "Key minimal 2 karakter")
    .max(60, "Key maksimal 60 karakter")
    .regex(/^[a-z0-9_.-]+$/, "Key hanya boleh huruf kecil, angka, titik, underscore, atau strip"),
  label: z
    .string({ error: "Label wajib diisi" })
    .trim()
    .min(2, "Label minimal 2 karakter")
    .max(80, "Label maksimal 80 karakter"),
});
