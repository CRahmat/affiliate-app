export const HEADER_VARIANTS = [
  { key: "classic", label: "Classic — Logo & Navigasi" },
  { key: "bold", label: "Bold — Promo Bar & Logo Tengah" },
  { key: "minimal", label: "Minimal — Ringkas" },
] as const;

export type HeaderVariantKey = (typeof HEADER_VARIANTS)[number]["key"];

export const DEFAULT_HEADER_VARIANT: HeaderVariantKey = "classic";

export function isHeaderVariantKey(value: string): value is HeaderVariantKey {
  return HEADER_VARIANTS.some((h) => h.key === value);
}

export function headerVariantLabel(key: string): string {
  return HEADER_VARIANTS.find((h) => h.key === key)?.label ?? key;
}
