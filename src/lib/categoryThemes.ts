export const CATEGORY_THEMES = [
  {
    key: "fresh-green",
    label: "Fresh Green (Default)",
    mode: "light" as const,
    accent: "#558b2f",
    accentSoft: "#f1f8e9",
    band: "#f1f8e9",
    bandText: "#201a12",
  },
  {
    key: "midnight-tech",
    label: "Midnight Tech",
    mode: "dark" as const,
    accent: "#fb923c",
    accentSoft: "#fff7ed",
    band: "#1c1917",
    bandText: "#fafaf9",
  },
  {
    key: "citrus-bold",
    label: "Citrus Bold",
    mode: "light" as const,
    accent: "#1c1917",
    accentSoft: "#f3fbc9",
    band: "#eef9c7",
    bandText: "#1c1917",
  },
  {
    key: "blush-soft",
    label: "Blush Soft",
    mode: "light" as const,
    accent: "#db2777",
    accentSoft: "#fdf2f8",
    band: "#fdf2f8",
    bandText: "#201a12",
  },
  {
    key: "bakery-orange",
    label: "Bakery Orange",
    mode: "light" as const,
    accent: "#c9762f",
    accentSoft: "#fdf1e4",
    band: "#fdf1e4",
    bandText: "#2b2318",
  },
] as const;

export type CategoryThemeKey = (typeof CATEGORY_THEMES)[number]["key"];
export type CategoryTheme = (typeof CATEGORY_THEMES)[number];

export const DEFAULT_THEME_KEY: CategoryThemeKey = "fresh-green";

export function getCategoryTheme(key: string): CategoryTheme {
  return CATEGORY_THEMES.find((t) => t.key === key) ?? CATEGORY_THEMES[0];
}

export function isCategoryThemeKey(value: string): value is CategoryThemeKey {
  return CATEGORY_THEMES.some((t) => t.key === value);
}
