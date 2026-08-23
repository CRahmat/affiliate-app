import { EMPTY_TYPOGRAPHY_STYLE, type BlockTypographyStyle } from "@/lib/blockTypography";

export const BLOCK_TYPES = [
  { type: "hero", label: "Hero" },
  { type: "story", label: "Cerita Page" },
  { type: "featuredProducts", label: "Produk Unggulan" },
  { type: "allProducts", label: "Semua Produk Page" },
  { type: "gallery", label: "Galeri Foto" },
  { type: "ingredients", label: "Bahan / Komposisi" },
  { type: "profileSpotlight", label: "Profil Sorotan" },
  { type: "testimonial", label: "Testimoni" },
  { type: "cta", label: "CTA Penutup" },
  { type: "footer", label: "Footer" },
] as const;

export type BrandBlockType = (typeof BLOCK_TYPES)[number]["type"];

export function blockTypeLabel(type: string): string {
  return BLOCK_TYPES.find((t) => t.type === type)?.label ?? type;
}

/** Varian tampilan yang bisa dipilih untuk tiap tipe section. Semua tipe punya minimal 2 pilihan. */
export const BLOCK_VARIANTS: Record<BrandBlockType, { key: string; label: string }[]> = {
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
  const list = BLOCK_VARIANTS[type as BrandBlockType];
  return list?.find((v) => v.key === variant)?.label ?? variant;
}

export type BlockColorOverride = {
  accent: string | null;
  background: string | null;
  text: string | null;
};

const EMPTY_COLOR_OVERRIDE: BlockColorOverride = { accent: null, background: null, text: null };

/** Definisi section di level Theme (platform admin): struktur, tampilan, tipografi — TANPA wording.
 * Disimpan di `Theme.blocks`. */
export type ThemeBlock = {
  id: string;
  type: BrandBlockType;
  variant: string;
  colorOverride: BlockColorOverride;
  style: BlockTypographyStyle;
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

/** Konten section di level Brand (admin tenant): wording/gambar/produk saja — TANPA variant/warna/
 * tipografi (itu ikut Theme yang dipakai Brand-nya, di-resolve lewat `id` yang sama). Disimpan di
 * `Brand.blocks`. */
export type BrandContentBlock =
  | { id: string; type: "hero"; data: HeroBlockData }
  | { id: string; type: "story"; data: StoryBlockData }
  | { id: string; type: "featuredProducts"; data: FeaturedProductsBlockData }
  | { id: string; type: "allProducts"; data: AllProductsBlockData }
  | { id: string; type: "gallery"; data: GalleryBlockData }
  | { id: string; type: "ingredients"; data: IngredientsBlockData }
  | { id: string; type: "profileSpotlight"; data: ProfileSpotlightBlockData }
  | { id: string; type: "testimonial"; data: TestimonialBlockData }
  | { id: string; type: "cta"; data: CtaBlockData }
  | { id: string; type: "footer"; data: FooterBlockData };

export function emptyBlockData(type: BrandBlockType): BrandContentBlock["data"] {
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

export function newThemeBlock(type: BrandBlockType, id: string): ThemeBlock {
  return {
    id,
    type,
    variant: "default",
    colorOverride: { ...EMPTY_COLOR_OVERRIDE },
    style: { ...EMPTY_TYPOGRAPHY_STYLE },
  };
}

export function newBrandContentBlock(type: BrandBlockType, id: string): BrandContentBlock {
  return { id, type, data: emptyBlockData(type) } as BrandContentBlock;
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
      return BLOCK_TYPES.some((t) => t.type === b.type);
    })
    .map(
      (b) =>
        ({
          id: b.id,
          type: b.type,
          variant: typeof b.variant === "string" ? b.variant : "default",
          colorOverride: parseColorOverride(b.colorOverride),
          style: parseTypographyStyle(b.style),
        }) as ThemeBlock
    );
}

/** Parse longgar untuk baca `Brand.blocks` dari DB. */
export function parseBrandContentBlocks(value: unknown): BrandContentBlock[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((b): b is Record<string, unknown> => {
      if (!isPlainObject(b)) return false;
      if (typeof b.id !== "string" || typeof b.type !== "string") return false;
      if (!isPlainObject(b.data)) return false;
      return BLOCK_TYPES.some((t) => t.type === b.type);
    })
    .map((b) => ({ id: b.id, type: b.type, data: b.data }) as BrandContentBlock);
}
