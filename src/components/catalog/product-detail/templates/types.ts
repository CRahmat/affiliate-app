import type { ProductCardData, ProductDetailData } from "@/lib/products";
import type { CategoryTheme } from "@/lib/categoryThemes";

export type ProductTemplateProps = {
  product: ProductDetailData;
  relatedProducts: ProductCardData[];
  theme: CategoryTheme;
};
