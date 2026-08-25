import { z } from "zod";
import { PLATFORM_COLOR_OPTIONS } from "@/lib/platformColors";
import { PRODUCT_TEMPLATES } from "@/lib/productTemplates";
import { isFontFamilyKey, isFontSizeKey, isFontWeightKey, isTextAlignKey } from "@/lib/blockTypography";
import { isContentWidthKey } from "@/lib/blockLayout";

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

  const platformIds = formData.getAll("platformIds").map((v) => v.toString().trim());
  const affiliateUrls = formData.getAll("affiliateUrls").map((v) => v.toString().trim());
  const platformLinks = platformIds
    .map((platformId, i) => ({ platformId, affiliateUrl: affiliateUrls[i] ?? "" }))
    .filter((row) => row.platformId !== "" && row.affiliateUrl !== "");

  return {
    name: emptyToUndefined(formData.get("name")),
    categoryName: emptyToUndefined(formData.get("categoryName")),
    pageId: emptyToUndefined(formData.get("pageId")),
    price: emptyToUndefined(formData.get("price")),
    compareAtPrice: emptyToUndefined(formData.get("compareAtPrice")),
    badge: emptyToUndefined(formData.get("badge")),
    imageUrl: emptyToUndefined(formData.get("imageUrl")),
    description: emptyToUndefined(formData.get("description")),
    images: stringList(formData, "images").slice(0, 8),
    highlights: stringList(formData, "highlights").slice(0, 10),
    specifications: specifications.slice(0, 20),
    platformLinks: platformLinks.slice(0, 6),
  };
}

export const productSchema = z.object({
  name: z
    .string({ error: "Nama produk wajib diisi" })
    .trim()
    .min(3, "Nama produk minimal 3 karakter")
    .max(200, "Nama produk maksimal 200 karakter"),
  categoryName: z
    .string({ error: "Kategori wajib diisi" })
    .trim()
    .min(2, "Kategori minimal 2 karakter")
    .max(60, "Kategori maksimal 60 karakter"),
  pageId: z.string({ error: "Pilih page" }).min(1, "Pilih page"),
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
  platformLinks: z
    .array(
      z.object({
        platformId: z.string().min(1),
        affiliateUrl: z.string().trim().url("Link affiliate tidak valid"),
      })
    )
    .min(1, "Pilih minimal 1 platform dan isi link affiliate-nya")
    .max(6, "Maksimal 6 platform per produk")
    .refine(
      (links) => new Set(links.map((l) => l.platformId)).size === links.length,
      "Satu platform tidak boleh dipilih dua kali di produk yang sama"
    ),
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
  // Divalidasi terhadap tabel Theme yang live di action layer (bukan array statis) — lihat
  // isCategoryThemeKey di src/lib/categoryThemes.ts.
  themeKey: z.string().trim().min(1, "Pilih tema").default("fresh-green"),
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

export function siteSettingFormDataToInput(formData: FormData) {
  return {
    siteName: emptyToUndefined(formData.get("siteName")),
    tagline: emptyToUndefined(formData.get("tagline")),
    heroDescription: emptyToUndefined(formData.get("heroDescription")),
    footerDescription: emptyToUndefined(formData.get("footerDescription")),
    contactWhatsapp: emptyToUndefined(formData.get("contactWhatsapp")),
    contactEmail: emptyToUndefined(formData.get("contactEmail")),
    contactAddress: emptyToUndefined(formData.get("contactAddress")),
    homeTheme: emptyToUndefined(formData.get("homeTheme")),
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
  contactAddress: z
    .string()
    .optional()
    .transform((v) => v ?? null),
  homeTheme: z.enum(["furniture", "sarab"]).default("furniture"),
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

// ---------- Page ----------

export function pageFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    logoUrl: emptyToUndefined(formData.get("logoUrl")),
    themeKey: emptyToUndefined(formData.get("themeKey")),
  };
}

export const pageSchema = z.object({
  name: z
    .string({ error: "Nama page wajib diisi" })
    .trim()
    .min(2, "Nama page minimal 2 karakter")
    .max(60, "Nama page maksimal 60 karakter"),
  logoUrl: z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (!v) return null;
      if (!z.url().safeParse(v).success) {
        ctx.addIssue({ code: "custom", message: "URL logo tidak valid" });
        return z.NEVER;
      }
      return v;
    }),
  // Divalidasi terhadap tabel Theme yang live di action layer (bukan array statis) — lihat
  // isCategoryThemeKey di src/lib/categoryThemes.ts.
  themeKey: z.string().trim().min(1, "Pilih tema").default("fresh-green"),
});

// ---------- Theme ----------

const requiredHexColorSchema = (label: string) =>
  z
    .string({ error: `${label} wajib diisi` })
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, `${label} harus berformat #rrggbb`);

export function themeFormDataToInput(formData: FormData) {
  return {
    label: emptyToUndefined(formData.get("label")),
    mode: emptyToUndefined(formData.get("mode")),
    accent: emptyToUndefined(formData.get("accent")),
    accentSoft: emptyToUndefined(formData.get("accentSoft")),
    band: emptyToUndefined(formData.get("band")),
    bandText: emptyToUndefined(formData.get("bandText")),
  };
}

export const themeSchema = z.object({
  label: z
    .string({ error: "Nama tema wajib diisi" })
    .trim()
    .min(2, "Nama tema minimal 2 karakter")
    .max(60, "Nama tema maksimal 60 karakter"),
  mode: z.enum(["LIGHT", "DARK"], { error: "Pilih mode tema" }),
  accent: requiredHexColorSchema("Warna aksen"),
  accentSoft: requiredHexColorSchema("Warna aksen lembut"),
  band: requiredHexColorSchema("Warna band"),
  bandText: requiredHexColorSchema("Warna teks band"),
});

export function componentFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    categoryId: emptyToUndefined(formData.get("categoryId")),
    placement: emptyToUndefined(formData.get("placement")),
    description: emptyToUndefined(formData.get("description")),
    thumbnailUrl: emptyToUndefined(formData.get("thumbnailUrl")),
    status: emptyToUndefined(formData.get("status")),
  };
}

export const componentSchema = z.object({
  name: z
    .string({ error: "Nama komponen wajib diisi" })
    .trim()
    .min(2, "Nama komponen minimal 2 karakter")
    .max(60, "Nama komponen maksimal 60 karakter"),
  categoryId: z.uuid({ error: "Kategori wajib dipilih" }),
  placement: z.enum(["FLEXIBLE", "HEADER", "FOOTER"], { error: "Pilih penempatan komponen" }),
  description: z
    .string()
    .trim()
    .max(500, "Deskripsi maksimal 500 karakter")
    .optional()
    .transform((v) => (v ? v : null)),
  thumbnailUrl: z
    .string()
    .trim()
    .max(500, "URL preview maksimal 500 karakter")
    .optional()
    .transform((v) => (v ? v : null)),
  status: z.enum(["ACTIVE", "INACTIVE"], { error: "Pilih status komponen" }),
});

const hexColorSchema = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .refine((v) => v === null || /^#[0-9a-fA-F]{6}$/.test(v), "Format warna harus #rrggbb")
  .optional()
  .transform((v) => v ?? null);

const heroBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  subheading: z.string().trim().max(300),
  ctaLabel: z.string().trim().max(60),
  ctaHref: z.string().trim().max(300),
  accentColor: hexColorSchema,
  productIds: z.array(z.string()).max(6),
});
const storyBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  body: z.string().trim().max(2000),
  imageUrl: z.string().trim().max(500),
  imagePosition: z.enum(["left", "right"]),
});
const featuredProductsBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  subheading: z.string().trim().max(300),
  productIds: z.array(z.string()).max(24),
});
const allProductsBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  subheading: z.string().trim().max(300),
});
const galleryBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  images: z.array(z.string().trim().max(500)).max(24),
});
const ingredientsBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  items: z
    .array(
      z.object({
        name: z.string().trim().max(80),
        description: z.string().trim().max(300),
        imageUrl: z.string().trim().max(500),
      })
    )
    .max(6),
});
const profileSpotlightBlockDataSchema = z.object({
  name: z.string().trim().max(80),
  role: z.string().trim().max(80),
  body: z.string().trim().max(1000),
  imageUrl: z.string().trim().max(500),
  badgeLabel: z.string().trim().max(60),
  ctaLabel: z.string().trim().max(60),
  ctaHref: z.string().trim().max(300),
  imagePosition: z.enum(["left", "right"]),
});
const testimonialBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  items: z
    .array(
      z.object({
        name: z.string().trim().max(80),
        quote: z.string().trim().max(600),
        rating: z.number().int().min(1).max(5),
      })
    )
    .max(24),
});
const ctaBlockDataSchema = z.object({
  heading: z.string().trim().max(120),
  subheading: z.string().trim().max(300),
  buttonLabel: z.string().trim().max(60),
  buttonHref: z.string().trim().max(300),
});
const footerBlockDataSchema = z.object({
  text: z.string().trim().max(600),
  contactWhatsapp: z.string().trim().max(60),
  contactEmail: z.string().trim().max(120),
});

const blockVariantSchema = z.string().trim().max(40).default("default");
const blockColorOverrideSchema = z
  .object({
    accent: hexColorSchema,
    background: hexColorSchema,
    text: hexColorSchema,
  })
  .default({ accent: null, background: null, text: null });

function nullableKeySchema(isValid: (value: string) => boolean, message: string) {
  return z
    .string()
    .nullable()
    .optional()
    .transform((v) => (v ? v : null))
    .refine((v) => v === null || isValid(v), message);
}

const blockTypographyStyleSchema = z
  .object({
    fontFamily: nullableKeySchema(isFontFamilyKey, "Pilihan font tidak valid"),
    fontSize: nullableKeySchema(isFontSizeKey, "Pilihan ukuran font tidak valid"),
    fontWeight: nullableKeySchema(isFontWeightKey, "Pilihan ketebalan font tidak valid"),
    textAlign: nullableKeySchema(isTextAlignKey, "Pilihan perataan teks tidak valid"),
  })
  .default({ fontFamily: null, fontSize: null, fontWeight: null, textAlign: null });

const contentWidthSchema = nullableKeySchema(isContentWidthKey, "Pilihan lebar konten tidak valid");

/** Struktur & gaya section di level Theme (platform admin) — tanpa wording. */
export const themeBlockSchema = z.discriminatedUnion("type", [
  z.object({ id: z.string(), type: z.literal("header"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("hero"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("story"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("featuredProducts"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("allProducts"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("gallery"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("ingredients"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("profileSpotlight"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("testimonial"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("cta"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("footer"), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
  z.object({ id: z.string(), type: z.literal("custom"), componentId: z.string(), variant: blockVariantSchema, colorOverride: blockColorOverrideSchema, style: blockTypographyStyleSchema, contentWidth: contentWidthSchema }),
]);

export const themeBlocksSchema = z.array(themeBlockSchema).max(30);

/** Konten section di level Page (admin tenant) — hanya wording/gambar/produk. */
export const pageContentBlockSchema = z.discriminatedUnion("type", [
  z.object({ id: z.string(), type: z.literal("hero"), data: heroBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("story"), data: storyBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("featuredProducts"), data: featuredProductsBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("allProducts"), data: allProductsBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("gallery"), data: galleryBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("ingredients"), data: ingredientsBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("profileSpotlight"), data: profileSpotlightBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("testimonial"), data: testimonialBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("cta"), data: ctaBlockDataSchema }),
  z.object({ id: z.string(), type: z.literal("footer"), data: footerBlockDataSchema }),
  z.object({
    id: z.string(),
    type: z.literal("custom"),
    componentId: z.string(),
    data: z.record(z.string(), z.string().max(5000)),
  }),
]);

export const pageContentBlocksSchema = z.array(pageContentBlockSchema).max(30);

// ---------- Component category (platform admin master data) ----------

export function componentCategoryFormDataToInput(formData: FormData) {
  return {
    label: emptyToUndefined(formData.get("label")),
  };
}

export const componentCategorySchema = z.object({
  label: z
    .string({ error: "Nama kategori wajib diisi" })
    .trim()
    .min(2, "Nama kategori minimal 2 karakter")
    .max(60, "Nama kategori maksimal 60 karakter"),
});

// ---------- Platform Admin ----------

export const platformLoginSchema = z.object({
  email: z.string({ error: "Email wajib diisi" }).trim().email("Email tidak valid"),
  password: z.string({ error: "Password wajib diisi" }).min(1, "Password wajib diisi"),
});

const hostnameRegex = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*(:[0-9]{1,5})?$/i;

export function organizationFormDataToInput(formData: FormData) {
  return {
    name: emptyToUndefined(formData.get("name")),
    domain: emptyToUndefined(formData.get("domain")),
    adminName: emptyToUndefined(formData.get("adminName")),
    adminEmail: emptyToUndefined(formData.get("adminEmail")),
    adminPassword: emptyToUndefined(formData.get("adminPassword")),
  };
}

export const organizationCreateSchema = z.object({
  name: z
    .string({ error: "Nama organisasi wajib diisi" })
    .trim()
    .min(2, "Nama organisasi minimal 2 karakter")
    .max(80, "Nama organisasi maksimal 80 karakter"),
  domain: z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (!v) return undefined;
      if (!hostnameRegex.test(v)) {
        ctx.addIssue({ code: "custom", message: "Format domain tidak valid" });
        return z.NEVER;
      }
      return v.toLowerCase();
    }),
  adminName: z
    .string({ error: "Nama admin wajib diisi" })
    .trim()
    .min(2, "Nama admin minimal 2 karakter"),
  adminEmail: z.string({ error: "Email admin wajib diisi" }).trim().email("Email tidak valid"),
  adminPassword: z
    .string({ error: "Password admin wajib diisi" })
    .min(8, "Password minimal 8 karakter"),
});

export function domainFormDataToInput(formData: FormData) {
  return {
    hostname: emptyToUndefined(formData.get("hostname")),
  };
}

export const domainSchema = z.object({
  hostname: z
    .string({ error: "Domain wajib diisi" })
    .trim()
    .toLowerCase()
    .refine((v) => hostnameRegex.test(v), "Format domain tidak valid"),
});

export function subscriptionFormDataToInput(formData: FormData) {
  return {
    status: emptyToUndefined(formData.get("status")),
    expiresAt: emptyToUndefined(formData.get("expiresAt")),
    notes: emptyToUndefined(formData.get("notes")),
  };
}

export const subscriptionSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"], { error: "Status tidak valid" }),
  expiresAt: z
    .string()
    .optional()
    .transform((v, ctx) => {
      if (!v) return undefined;
      const date = new Date(v);
      if (Number.isNaN(date.getTime())) {
        ctx.addIssue({ code: "custom", message: "Tanggal tidak valid" });
        return z.NEVER;
      }
      return date;
    }),
  notes: z.string().trim().max(500, "Catatan maksimal 500 karakter").optional(),
});

export const renewalSchema = z.object({
  durationMonths: z.coerce
    .number({ error: "Durasi wajib dipilih" })
    .int()
    .refine((v) => [1, 3, 6, 12].includes(v), "Durasi tidak valid"),
});
