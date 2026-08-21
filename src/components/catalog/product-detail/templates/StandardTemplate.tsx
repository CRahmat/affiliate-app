import { CategoryThemeHero } from "@/components/catalog/product-detail/CategoryThemeHero";
import { ProductGallery } from "@/components/catalog/product-detail/ProductGallery";
import { ProductBuyBox } from "@/components/catalog/product-detail/ProductBuyBox";
import { ProductHighlights } from "@/components/catalog/product-detail/ProductHighlights";
import { ProductDescription } from "@/components/catalog/product-detail/ProductDescription";
import { ProductSpecTable } from "@/components/catalog/product-detail/ProductSpecTable";
import { ProductReviews } from "@/components/catalog/product-detail/ProductReviews";
import { RelatedProducts } from "@/components/catalog/product-detail/RelatedProducts";
import type { ProductTemplateProps } from "@/components/catalog/product-detail/templates/types";

export function StandardTemplate({ product, relatedProducts }: ProductTemplateProps) {
  const images = [product.imageUrl, ...product.images.map((i) => i.url)];

  return (
    <div className="flex flex-col gap-10">
      <CategoryThemeHero category={product.category} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <ProductGallery images={images} alt={product.name} themeKey={product.category.themeKey} />
        <ProductBuyBox product={product} />
      </div>

      <div className="flex flex-col gap-8">
        <ProductHighlights highlights={product.highlights} themeKey={product.category.themeKey} />
        <ProductDescription description={product.description} themeKey={product.category.themeKey} />
        <ProductSpecTable specifications={product.specifications} themeKey={product.category.themeKey} />
        <ProductReviews product={product} />
      </div>

      <RelatedProducts products={relatedProducts} />
    </div>
  );
}
