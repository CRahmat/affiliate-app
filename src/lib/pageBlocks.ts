import { EMPTY_TYPOGRAPHY_STYLE, type BlockTypographyStyle } from "@/lib/blockTypography";
import { isContentWidthKey, type ContentWidthKey } from "@/lib/blockLayout";

export const SECTION_CATEGORIES = [
  { key: "hero", label: "Hero" },
  { key: "konten", label: "Konten" },
  { key: "produk", label: "Produk" },
  { key: "sosial", label: "Sosial Bukti" },
  { key: "cta", label: "CTA" },
] as const;

export type SectionCategory = (typeof SECTION_CATEGORIES)[number]["key"];

export const BLOCK_TYPES = [
  { type: "hero", label: "Hero", category: "hero" },
  { type: "story", label: "Cerita Page", category: "konten" },
  { type: "featuredProducts", label: "Produk Unggulan", category: "produk" },
  { type: "allProducts", label: "Semua Produk Page", category: "produk" },
  { type: "gallery", label: "Galeri Foto", category: "konten" },
  { type: "ingredients", label: "Bahan / Komposisi", category: "konten" },
  { type: "profileSpotlight", label: "Profil Sorotan", category: "konten" },
  { type: "testimonial", label: "Testimoni", category: "sosial" },
  { type: "cta", label: "CTA Penutup", category: "cta" },
  { type: "footer", label: "Footer", category: "cta" },
] as const;

export type PageBlockType = (typeof BLOCK_TYPES)[number]["type"];

/** Header ada di level Theme (ThemeBlock) tapi bukan konten yang diisi admin tenant lewat
 * PageBuilder (tidak ada wording) — jadi bukan bagian dari `PageBlockType`/`BLOCK_TYPES`.
 * "custom" adalah section hasil upload template (HTML/CSS asli + fieldSchema), direferensikan
 * lewat `componentId` ke katalog `Component` (bukan tipe+variant tetap seperti block lain). */
export type ThemeBlockType = PageBlockType | "header" | "custom";

/** Tipe section yang bisa dipilih lewat popup "Tambah Section" — semua kecuali footer, yang
 * punya slot tetap tersendiri di bagian bawah struktur tema. */
export const PICKABLE_BLOCK_TYPES = BLOCK_TYPES.filter((t) => t.type !== "footer");

export function blockTypeLabel(type: string): string {
  if (type === "header") return "Header";
  if (type === "custom") return "Custom";
  return BLOCK_TYPES.find((t) => t.type === type)?.label ?? type;
}

/** Slug kebab-case tiap tipe section, dipakai untuk kunci ke `componentPreviewRegistry` (mis.
 * "featuredProducts" -> "featured-products"). Tidak dipakai untuk "custom" — lihat
 * `blockPreviewSlug`. */
const BLOCK_TYPE_SLUG: Record<Exclude<ThemeBlockType, "custom">, string> = {
  header: "header",
  hero: "hero",
  story: "story",
  featuredProducts: "featured-products",
  allProducts: "all-products",
  gallery: "gallery",
  ingredients: "ingredients",
  profileSpotlight: "profile-spotlight",
  testimonial: "testimonial",
  cta: "cta",
  footer: "footer",
};

/** Slug preview untuk kombinasi tipe+varian section (mis. hero + centered -> "hero-centered"),
 * dipakai untuk lookup di `renderComponentPreview`. Section "custom" (hasil upload template)
 * tidak punya varian tetap — preview-nya di-lookup lewat baris `Component` itu sendiri, jadi
 * slug-nya cuma token `custom:<componentId>` yang ditangani terpisah oleh pemanggil. */
export function blockPreviewSlug(type: ThemeBlockType, variant: string, componentId?: string | null): string {
  if (type === "custom") return `custom:${componentId ?? ""}`;
  return `${BLOCK_TYPE_SLUG[type]}-${variant}`;
}

/** Varian tampilan yang bisa dipilih untuk tiap tipe section. Semua tipe punya minimal 2 pilihan.
 * Untuk "footer"/"header", ini cuma fallback statis — pilihan sebenarnya ditentukan lewat katalog
 * `Component` (placement FOOTER/HEADER) dan dioper sebagai `variantOptions` ke ThemeBlockEditorCard. */
export const BLOCK_VARIANTS: Record<Exclude<ThemeBlockType, "custom">, { key: string; label: string }[]> = {
  header: [
    { key: "classic", label: "Klasik" },
    { key: "bold", label: "Bold" },
  ],
  hero: [
    { key: "default", label: "Showcase Kolase" },
    { key: "centered", label: "Terpusat" },
  ],
  story: [
    { key: "default", label: "Gambar Samping" },
    { key: "stacked", label: "Bertumpuk" },
  ],
  featuredProducts: [
    { key: "default", label: "Grid Kartu" },
    { key: "carousel", label: "Baris Geser" },
  ],
  allProducts: [
    { key: "default", label: "Grid & Filter" },
    { key: "compact", label: "Ringkas" },
  ],
  gallery: [
    { key: "default", label: "Grid Kotak" },
    { key: "masonry", label: "Masonry" },
  ],
  ingredients: [
    { key: "default", label: "Grid Kartu" },
    { key: "list", label: "List" },
  ],
  profileSpotlight: [
    { key: "default", label: "Gambar Samping" },
    { key: "centered", label: "Terpusat" },
  ],
  testimonial: [
    { key: "default", label: "Grid Kartu" },
    { key: "single", label: "Satu Sorotan" },
  ],
  cta: [
    { key: "default", label: "Band Polos" },
    { key: "split", label: "Split Judul & Tombol" },
  ],
  footer: [
    { key: "default", label: "Kolom Lengkap" },
    { key: "minimal", label: "Ringkas" },
  ],
};

export function blockVariantLabel(type: string, variant: string): string {
  if (type === "custom") return "";
  const list = BLOCK_VARIANTS[type as Exclude<ThemeBlockType, "custom">];
  return list?.find((v) => v.key === variant)?.label ?? variant;
}

export type BlockColorOverride = {
  accent: string | null;
  background: string | null;
  text: string | null;
};

const EMPTY_COLOR_OVERRIDE: BlockColorOverride = { accent: null, background: null, text: null };

/** Definisi section di level Theme (platform admin): struktur, tampilan, tipografi — TANPA wording.
 * Disimpan di `Theme.blocks`. `componentId` cuma dipakai kalau `type === "custom"` — menunjuk
 * baris `Component` (sourceType CUSTOM) yang jadi sumber HTML/CSS/fieldSchema section ini,
 * karena "custom" section bukan tipe+variant tetap seperti block lain. */
export type ThemeBlock = {
  id: string;
  type: ThemeBlockType;
  variant: string;
  colorOverride: BlockColorOverride;
  style: BlockTypographyStyle;
  contentWidth: ContentWidthKey | null;
  componentId?: string | null;
};

export type HeroBlockData = {
  heading: string;
  subheading: string;
  ctaLabel: string;
  ctaHref: string;
  accentColor: string | null;
  productIds: string[];
};
export type StoryBlockData = {
  heading: string;
  body: string;
  imageUrl: string;
  imagePosition: "left" | "right";
};
export type FeaturedProductsBlockData = {
  heading: string;
  subheading: string;
  productIds: string[];
};
export type AllProductsBlockData = { heading: string; subheading: string };
export type GalleryBlockData = { heading: string; images: string[] };
export type IngredientItem = { name: string; description: string; imageUrl: string };
export type IngredientsBlockData = { heading: string; items: IngredientItem[] };
export type ProfileSpotlightBlockData = {
  name: string;
  role: string;
  body: string;
  imageUrl: string;
  badgeLabel: string;
  ctaLabel: string;
  ctaHref: string;
  imagePosition: "left" | "right";
};
export type TestimonialItem = { name: string; quote: string; rating: number };
export type TestimonialBlockData = { heading: string; items: TestimonialItem[] };
export type CtaBlockData = {
  heading: string;
  subheading: string;
  buttonLabel: string;
  buttonHref: string;
};
export type FooterBlockData = {
  text: string;
  contactWhatsapp: string;
  contactEmail: string;
};

/** Konten section di level Page (admin tenant): wording/gambar/produk saja — TANPA variant/warna/
 * tipografi (itu ikut Theme yang dipakai Page-nya, di-resolve lewat `id` yang sama). Disimpan di
 * `Page.blocks`. */
export type PageContentBlock =
  | { id: string; type: "hero"; data: HeroBlockData }
  | { id: string; type: "story"; data: StoryBlockData }
  | { id: string; type: "featuredProducts"; data: FeaturedProductsBlockData }
  | { id: string; type: "allProducts"; data: AllProductsBlockData }
  | { id: string; type: "gallery"; data: GalleryBlockData }
  | { id: string; type: "ingredients"; data: IngredientsBlockData }
  | { id: string; type: "profileSpotlight"; data: ProfileSpotlightBlockData }
  | { id: string; type: "testimonial"; data: TestimonialBlockData }
  | { id: string; type: "cta"; data: CtaBlockData }
  | { id: string; type: "footer"; data: FooterBlockData }
  | { id: string; type: "custom"; componentId: string; data: Record<string, string> };

export function emptyBlockData(type: PageBlockType): PageContentBlock["data"] {
  switch (type) {
    case "hero":
      return { heading: "", subheading: "", ctaLabel: "", ctaHref: "", accentColor: null, productIds: [] };
    case "story":
      return { heading: "", body: "", imageUrl: "", imagePosition: "left" };
    case "featuredProducts":
      return { heading: "", subheading: "", productIds: [] };
    case "allProducts":
      return { heading: "", subheading: "" };
    case "gallery":
      return { heading: "", images: [] };
    case "ingredients":
      return { heading: "", items: [] };
    case "profileSpotlight":
      return {
        name: "",
        role: "",
        body: "",
        imageUrl: "",
        badgeLabel: "",
        ctaLabel: "",
        ctaHref: "",
        imagePosition: "left",
      };
    case "testimonial":
      return { heading: "", items: [] };
    case "cta":
      return { heading: "", subheading: "", buttonLabel: "", buttonHref: "" };
    case "footer":
      return { text: "", contactWhatsapp: "", contactEmail: "" };
  }
}

export function newThemeBlock(type: ThemeBlockType, id: string, componentId?: string | null): ThemeBlock {
  return {
    id,
    type,
    variant: "default",
    colorOverride: { ...EMPTY_COLOR_OVERRIDE },
    style: { ...EMPTY_TYPOGRAPHY_STYLE },
    contentWidth: null,
    componentId: type === "custom" ? (componentId ?? null) : null,
  };
}

export function newPageContentBlock(type: PageBlockType, id: string): PageContentBlock {
  return { id, type, data: emptyBlockData(type) } as PageContentBlock;
}

/** Field default kosong untuk section "custom", dibentuk dari `Component.fieldSchema` (bukan
 * tipe data statis seperti block lain — tiap komponen upload punya field-nya sendiri). */
export function newCustomPageContentBlock(
  id: string,
  componentId: string,
  fieldKeys: string[]
): PageContentBlock {
  const data: Record<string, string> = {};
  for (const key of fieldKeys) data[key] = "";
  return { id, type: "custom", componentId, data };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseColorOverride(value: unknown): BlockColorOverride {
  if (!isPlainObject(value)) return { ...EMPTY_COLOR_OVERRIDE };
  const pick = (key: keyof BlockColorOverride) => (typeof value[key] === "string" ? (value[key] as string) : null);
  return { accent: pick("accent"), background: pick("background"), text: pick("text") };
}

function parseTypographyStyle(value: unknown): BlockTypographyStyle {
  if (!isPlainObject(value)) return { ...EMPTY_TYPOGRAPHY_STYLE };
  const pick = (key: keyof BlockTypographyStyle) => (typeof value[key] === "string" ? (value[key] as string) : null);
  return {
    fontFamily: pick("fontFamily") as BlockTypographyStyle["fontFamily"],
    fontSize: pick("fontSize") as BlockTypographyStyle["fontSize"],
    fontWeight: pick("fontWeight") as BlockTypographyStyle["fontWeight"],
    textAlign: pick("textAlign") as BlockTypographyStyle["textAlign"],
  };
}

/** Parse longgar untuk baca `Theme.blocks` dari DB — data tidak valid/rusak difilter, bukan bikin
 * halaman error. */
export function parseThemeBlocks(value: unknown): ThemeBlock[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((b): b is Record<string, unknown> => {
      if (!isPlainObject(b)) return false;
      if (typeof b.id !== "string" || typeof b.type !== "string") return false;
      if (b.type === "custom") return typeof b.componentId === "string";
      return b.type === "header" || BLOCK_TYPES.some((t) => t.type === b.type);
    })
    .map(
      (b) =>
        ({
          id: b.id,
          type: b.type,
          variant: typeof b.variant === "string" ? b.variant : "default",
          colorOverride: parseColorOverride(b.colorOverride),
          style: parseTypographyStyle(b.style),
          contentWidth: typeof b.contentWidth === "string" && isContentWidthKey(b.contentWidth) ? b.contentWidth : null,
          componentId: typeof b.componentId === "string" ? b.componentId : null,
        }) as ThemeBlock
    );
}

/** Parse longgar untuk baca `Page.blocks` dari DB. */
export function parsePageContentBlocks(value: unknown): PageContentBlock[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((b): b is Record<string, unknown> => {
      if (!isPlainObject(b)) return false;
      if (typeof b.id !== "string" || typeof b.type !== "string") return false;
      if (!isPlainObject(b.data)) return false;
      if (b.type === "custom") return typeof b.componentId === "string";
      return BLOCK_TYPES.some((t) => t.type === b.type);
    })
    .map((b) => ({ id: b.id, type: b.type, componentId: b.componentId, data: b.data }) as PageContentBlock);
}
