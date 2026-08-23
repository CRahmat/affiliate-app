import type { CSSProperties } from "react";

/** Font yang tersedia — dibatasi ke yang sudah dimuat via next/font/google di src/app/layout.tsx,
 * karena next/font butuh import statis saat build, jadi tidak bisa pilih font Google bebas di runtime. */
export const FONT_FAMILIES = [
  { key: "jost", label: "Jost (Default)", cssValue: "var(--font-jost), sans-serif" },
  { key: "cormorant", label: "Cormorant Garamond (Serif)", cssValue: "var(--font-cormorant), serif" },
  { key: "poppins", label: "Poppins", cssValue: "var(--font-poppins), sans-serif" },
  { key: "playfair", label: "Playfair Display (Serif Tebal)", cssValue: "var(--font-playfair), serif" },
  { key: "dancing-script", label: "Dancing Script (Script)", cssValue: "var(--font-dancing-script), cursive" },
] as const;
export type FontFamilyKey = (typeof FONT_FAMILIES)[number]["key"];

export const FONT_SIZES = [
  { key: "sm", label: "Kecil", cssValue: "0.875rem" },
  { key: "md", label: "Sedang (Default)", cssValue: "1rem" },
  { key: "lg", label: "Besar", cssValue: "1.25rem" },
  { key: "xl", label: "Sangat Besar", cssValue: "1.75rem" },
] as const;
export type FontSizeKey = (typeof FONT_SIZES)[number]["key"];

export const FONT_WEIGHTS = [
  { key: "normal", label: "Normal", cssValue: "400" },
  { key: "medium", label: "Medium", cssValue: "500" },
  { key: "bold", label: "Tebal", cssValue: "700" },
] as const;
export type FontWeightKey = (typeof FONT_WEIGHTS)[number]["key"];

export const TEXT_ALIGNS = [
  { key: "left", label: "Kiri" },
  { key: "center", label: "Tengah" },
  { key: "right", label: "Kanan" },
] as const;
export type TextAlignKey = (typeof TEXT_ALIGNS)[number]["key"];

export type BlockTypographyStyle = {
  fontFamily: FontFamilyKey | null;
  fontSize: FontSizeKey | null;
  fontWeight: FontWeightKey | null;
  textAlign: TextAlignKey | null;
};

export const EMPTY_TYPOGRAPHY_STYLE: BlockTypographyStyle = {
  fontFamily: null,
  fontSize: null,
  fontWeight: null,
  textAlign: null,
};

export function isFontFamilyKey(value: string): value is FontFamilyKey {
  return FONT_FAMILIES.some((f) => f.key === value);
}
export function isFontSizeKey(value: string): value is FontSizeKey {
  return FONT_SIZES.some((f) => f.key === value);
}
export function isFontWeightKey(value: string): value is FontWeightKey {
  return FONT_WEIGHTS.some((f) => f.key === value);
}
export function isTextAlignKey(value: string): value is TextAlignKey {
  return TEXT_ALIGNS.some((a) => a.key === value);
}

/** Ubah pilihan tipografi (key kurasi) jadi CSS siap-pakai untuk elemen judul/body sebuah section. */
export function resolveTypographyStyle(style: BlockTypographyStyle | null | undefined): CSSProperties {
  if (!style) return {};
  const css: CSSProperties = {};
  if (style.fontFamily) css.fontFamily = FONT_FAMILIES.find((f) => f.key === style.fontFamily)?.cssValue;
  if (style.fontSize) css.fontSize = FONT_SIZES.find((f) => f.key === style.fontSize)?.cssValue;
  if (style.fontWeight) css.fontWeight = FONT_WEIGHTS.find((f) => f.key === style.fontWeight)?.cssValue;
  if (style.textAlign) css.textAlign = style.textAlign;
  return css;
}
