export const BLOCK_TYPES = [
  { type: "hero", label: "Hero" },
  { type: "story", label: "Cerita Merek" },
  { type: "featuredProducts", label: "Produk Unggulan" },
  { type: "allProducts", label: "Semua Produk Merek" },
  { type: "gallery", label: "Galeri Foto" },
  { type: "ingredients", label: "Bahan / Komposisi" },
  { type: "profileSpotlight", label: "Profil Sorotan" },
  { type: "testimonial", label: "Testimoni" },
  { type: "cta", label: "CTA Penutup" },
] as const;

export type BrandBlockType = (typeof BLOCK_TYPES)[number]["type"];

export function blockTypeLabel(type: string): string {
  return BLOCK_TYPES.find((t) => t.type === type)?.label ?? type;
}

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

export type BrandBlock =
  | { id: string; type: "hero"; data: HeroBlockData }
  | { id: string; type: "story"; data: StoryBlockData }
  | { id: string; type: "featuredProducts"; data: FeaturedProductsBlockData }
  | { id: string; type: "allProducts"; data: AllProductsBlockData }
  | { id: string; type: "gallery"; data: GalleryBlockData }
  | { id: string; type: "ingredients"; data: IngredientsBlockData }
  | { id: string; type: "profileSpotlight"; data: ProfileSpotlightBlockData }
  | { id: string; type: "testimonial"; data: TestimonialBlockData }
  | { id: string; type: "cta"; data: CtaBlockData };

export function emptyBlockData(type: BrandBlockType): BrandBlock["data"] {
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
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Parse longgar untuk baca dari DB — data tidak valid/rusak difilter, bukan bikin halaman error. */
export function parseBrandBlocks(value: unknown): BrandBlock[] {
  if (!Array.isArray(value)) return [];
  return value.filter((b): b is BrandBlock => {
    if (!isPlainObject(b)) return false;
    if (typeof b.id !== "string" || typeof b.type !== "string") return false;
    if (!isPlainObject(b.data)) return false;
    return BLOCK_TYPES.some((t) => t.type === b.type);
  });
}
