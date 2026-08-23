import { CategoryThemeHero } from "@/components/catalog/product-detail/CategoryThemeHero";
import { ProductGallery } from "@/components/catalog/product-detail/ProductGallery";
import { ProductBuyBox } from "@/components/catalog/product-detail/ProductBuyBox";
import { ProductHighlights } from "@/components/catalog/product-detail/ProductHighlights";
import { ProductDescription } from "@/components/catalog/product-detail/ProductDescription";
import { ProductSpecTable } from "@/components/catalog/product-detail/ProductSpecTable";
import { ProductReviews } from "@/components/catalog/product-detail/ProductReviews";
import { RelatedProducts } from "@/components/catalog/product-detail/RelatedProducts";
import type { ProductTemplateProps } from "@/components/catalog/product-detail/templates/types";

export function VisualTemplate({ product, relatedProducts, theme }: ProductTemplateProps) {
  const images = [product.imageUrl, ...product.images.map((i) => i.url)];

  return (
    <div className="flex flex-col gap-10">
      <CategoryThemeHero category={product.category} theme={theme} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr]">
        <ProductGallery images={images} alt={product.name} emphasize accent={theme.accent} />
        <div className="flex flex-col gap-6">
          <ProductBuyBox product={product} theme={theme} />
          <ProductHighlights highlights={product.highlights} theme={theme} />
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <ProductDescription description={product.description} theme={theme} />
        <ProductSpecTable specifications={product.specifications} theme={theme} />
        <ProductReviews product={product} theme={theme} />
      </div>

      <RelatedProducts products={relatedProducts} />
    </div>
  );
}
