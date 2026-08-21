export const HOMEPAGE_TEMPLATES = [
  {
    key: "minimal",
    label: "Minimal",
    description: "Judul center, filter kategori, dan satu grid produk — bersih dan fokus ke pencarian.",
  },
  {
    key: "showcase",
    label: "Showcase (Sneaker Store)",
    description: "Landing page penuh: hero besar, tile kategori, beberapa koleksi produk, dan banner CTA.",
  },
] as const;

export type HomepageTemplateKey = (typeof HOMEPAGE_TEMPLATES)[number]["key"];

export const DEFAULT_HOMEPAGE_TEMPLATE_KEY: HomepageTemplateKey = "minimal";

export function isHomepageTemplateKey(value: string): value is HomepageTemplateKey {
  return HOMEPAGE_TEMPLATES.some((t) => t.key === value);
}
