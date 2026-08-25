import type { CSSProperties } from "react";

/** Preset lebar konten per section — supaya section tidak selalu penuh mengikuti lebar halaman,
 * admin bisa pilih lebar standar yang sudah dikurasi. */
export const CONTENT_WIDTHS = [
  { key: "full", label: "Penuh (ikut lebar halaman)", maxWidthRem: null },
  { key: "wide", label: "Lebar", maxWidthRem: 72 },
  { key: "standard", label: "Standar", maxWidthRem: 64 },
  { key: "narrow", label: "Sempit", maxWidthRem: 48 },
] as const;

export type ContentWidthKey = (typeof CONTENT_WIDTHS)[number]["key"];

export function isContentWidthKey(value: string): value is ContentWidthKey {
  return CONTENT_WIDTHS.some((c) => c.key === value);
}

export function contentWidthLabel(key: string): string {
  return CONTENT_WIDTHS.find((c) => c.key === key)?.label ?? key;
}

/** CSS untuk membatasi & memusatkan konten section sesuai preset lebar terpilih. `null`/"full"
 * berarti ikut lebar halaman apa adanya (tidak ada pembatasan tambahan). */
export function contentWidthStyle(key: ContentWidthKey | null | undefined): CSSProperties {
  if (!key) return {};
  const preset = CONTENT_WIDTHS.find((c) => c.key === key);
  if (!preset || preset.maxWidthRem == null) return {};
  return { maxWidth: `${preset.maxWidthRem}rem`, marginLeft: "auto", marginRight: "auto" };
}
