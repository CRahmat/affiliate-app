import { prisma } from "@/lib/prisma";
import { DEFAULT_THEME_KEY, type CategoryThemeKey } from "@/lib/categoryThemeConstants";

export type CategoryTheme = {
  key: string;
  label: string;
  mode: "light" | "dark";
  accent: string;
  accentSoft: string;
  band: string;
  bandText: string;
};

export { DEFAULT_THEME_KEY, type CategoryThemeKey };

/** Dipakai hanya kalau `themeKey` yang tersimpan sudah tidak ada lagi di tabel Theme (mis. tema
 * dihapus platform admin) — supaya halaman tetap render, bukan error. */
const FALLBACK_THEME: CategoryTheme = {
  key: DEFAULT_THEME_KEY,
  label: "Fresh Green (Default)",
  mode: "light",
  accent: "#558b2f",
  accentSoft: "#f1f8e9",
  band: "#f1f8e9",
  bandText: "#201a12",
};

type ThemeRow = {
  key: string;
  label: string;
  mode: "LIGHT" | "DARK";
  accent: string;
  accentSoft: string;
  band: string;
  bandText: string;
};

function toCategoryTheme(row: ThemeRow): CategoryTheme {
  return {
    key: row.key,
    label: row.label,
    mode: row.mode === "DARK" ? "dark" : "light",
    accent: row.accent,
    accentSoft: row.accentSoft,
    band: row.band,
    bandText: row.bandText,
  };
}

/** Sumber warna live dari tabel `Theme` — dipakai di semua halaman publik & admin. */
export async function getCategoryTheme(key: string): Promise<CategoryTheme> {
  const row = await prisma.theme.findUnique({ where: { key } });
  return row ? toCategoryTheme(row) : FALLBACK_THEME;
}

export async function listCategoryThemes(): Promise<CategoryTheme[]> {
  const rows = await prisma.theme.findMany({ orderBy: { sortOrder: "asc" } });
  return rows.map(toCategoryTheme);
}

/** Peta key -> warna aksen, di-fetch sekali lalu dipakai sinkron saat membangun banyak
 * ProductCardData sekaligus (mis. daftar produk) — menghindari N+1 query per produk. */
export async function getThemeAccentMap(): Promise<Map<string, string>> {
  const themes = await listCategoryThemes();
  return new Map(themes.map((t) => [t.key, t.accent]));
}

/** Peta key -> CategoryTheme lengkap, dipakai saat render daftar (mis. grid merek) supaya cuma
 * satu query untuk semua item, bukan N+1. */
export async function getCategoryThemeMap(): Promise<Map<string, CategoryTheme>> {
  const themes = await listCategoryThemes();
  return new Map(themes.map((t) => [t.key, t]));
}

export function pickCategoryTheme(themeMap: Map<string, CategoryTheme>, key: string): CategoryTheme {
  return themeMap.get(key) ?? FALLBACK_THEME;
}

export async function isCategoryThemeKey(value: string): Promise<boolean> {
  const row = await prisma.theme.findUnique({ where: { key: value }, select: { id: true } });
  return row !== null;
}
