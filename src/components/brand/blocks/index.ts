import { createElement } from "react";
import { HeroBlock } from "@/components/brand/blocks/HeroBlock";
import { StoryBlock } from "@/components/brand/blocks/StoryBlock";
import { FeaturedProductsBlock } from "@/components/brand/blocks/FeaturedProductsBlock";
import { AllProductsBlock } from "@/components/brand/blocks/AllProductsBlock";
import { GalleryBlock } from "@/components/brand/blocks/GalleryBlock";
import { IngredientsBlock } from "@/components/brand/blocks/IngredientsBlock";
import { ProfileSpotlightBlock } from "@/components/brand/blocks/ProfileSpotlightBlock";
import { TestimonialBlock } from "@/components/brand/blocks/TestimonialBlock";
import { CtaBlock } from "@/components/brand/blocks/CtaBlock";
import type { BrandBlock } from "@/lib/brandBlocks";
import type { BrandBlockRenderContext } from "@/components/brand/blocks/types";

export function renderBrandBlock(block: BrandBlock, ctx: BrandBlockRenderContext) {
  switch (block.type) {
    case "hero":
      return createElement(HeroBlock, { data: block.data, theme: ctx.theme, products: ctx.heroProducts });
    case "story":
      return createElement(StoryBlock, { data: block.data, theme: ctx.theme });
    case "featuredProducts":
      return createElement(FeaturedProductsBlock, {
        data: block.data,
        theme: ctx.theme,
        products: ctx.featuredProducts,
      });
    case "allProducts":
      return createElement(AllProductsBlock, {
        data: block.data,
        theme: ctx.theme,
        brandSlug: ctx.brandSlug,
        page: ctx.allProductsPage,
        categories: ctx.categories,
      });
    case "gallery":
      return createElement(GalleryBlock, { data: block.data, theme: ctx.theme });
    case "ingredients":
      return createElement(IngredientsBlock, { data: block.data, theme: ctx.theme });
    case "profileSpotlight":
      return createElement(ProfileSpotlightBlock, { data: block.data, theme: ctx.theme });
    case "testimonial":
      return createElement(TestimonialBlock, { data: block.data, theme: ctx.theme });
    case "cta":
      return createElement(CtaBlock, { data: block.data, theme: ctx.theme });
  }
}
