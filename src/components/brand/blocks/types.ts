import type { CategoryTheme } from "@/lib/categoryThemes";
import type { ProductCardData } from "@/lib/products";

export type BrandBlockRenderContext = {
  theme: CategoryTheme;
  brandSlug: string;
  heroProducts: ProductCardData[];
  featuredProducts: ProductCardData[];
  allProductsPage: { items: ProductCardData[]; hasMore: boolean; total: number } | null;
  categories: { name: string; slug: string }[];
};
