import type { CategoryTheme } from "@/lib/categoryThemes";
import type { ProductCardData } from "@/lib/products";

export type PageBlockRenderContext = {
  theme: CategoryTheme;
  pageSlug: string;
  siteName: string;
  heroProducts: ProductCardData[];
  featuredProducts: ProductCardData[];
  allProductsPage: { items: ProductCardData[]; hasMore: boolean; total: number } | null;
  categories: { name: string; slug: string }[];
  /** Baris `Component` (sourceType CUSTOM) yang direferensikan section "custom" di halaman ini,
   * dikunci per `Component.id` — dipakai `renderPageBlock` untuk render Shadow DOM-nya.
   * `fieldSchema` dipakai supaya substitusi placeholder tahu tipe tiap field (lihat
   * `substituteFieldPlaceholders`). */
  customComponents?: Record<string, { htmlTemplate: string | null; cssSource: string | null; fieldSchema: unknown }>;
};
