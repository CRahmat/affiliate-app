import type { ProductCardData, ProductDetailData } from "@/lib/products";

export type ProductTemplateProps = {
  product: ProductDetailData;
  relatedProducts: ProductCardData[];
};
