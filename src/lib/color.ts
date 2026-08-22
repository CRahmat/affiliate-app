const HEX_RE = /^#([0-9a-fA-F]{6})$/;

export function isValidHexColor(value: string): boolean {
  return HEX_RE.test(value.trim());
}

/** Relative luminance sederhana (bukan CIE penuh) — cukup untuk memilih teks hitam/putih di atas warna aksen. */
export function isDarkColor(hex: string): boolean {
  const match = HEX_RE.exec(hex.trim());
  if (!match) return false;

  const value = match[1];
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  return luminance < 0.55;
}
