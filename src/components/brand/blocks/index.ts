import { createElement } from "react";
import { HeroBlock } from "@/components/brand/blocks/HeroBlock";
import { HeroBlockCentered } from "@/components/brand/blocks/HeroBlockCentered";
import { StoryBlock } from "@/components/brand/blocks/StoryBlock";
import { StoryBlockStacked } from "@/components/brand/blocks/StoryBlockStacked";
import { FeaturedProductsBlock } from "@/components/brand/blocks/FeaturedProductsBlock";
import { FeaturedProductsBlockCarousel } from "@/components/brand/blocks/FeaturedProductsBlockCarousel";
import { AllProductsBlock } from "@/components/brand/blocks/AllProductsBlock";
import { AllProductsBlockCompact } from "@/components/brand/blocks/AllProductsBlockCompact";
import { GalleryBlock } from "@/components/brand/blocks/GalleryBlock";
import { GalleryBlockMasonry } from "@/components/brand/blocks/GalleryBlockMasonry";
import { IngredientsBlock } from "@/components/brand/blocks/IngredientsBlock";
import { IngredientsBlockList } from "@/components/brand/blocks/IngredientsBlockList";
import { ProfileSpotlightBlock } from "@/components/brand/blocks/ProfileSpotlightBlock";
import { ProfileSpotlightBlockCentered } from "@/components/brand/blocks/ProfileSpotlightBlockCentered";
import { TestimonialBlock } from "@/components/brand/blocks/TestimonialBlock";
import { TestimonialBlockSingle } from "@/components/brand/blocks/TestimonialBlockSingle";
import { CtaBlock } from "@/components/brand/blocks/CtaBlock";
import { CtaBlockSplit } from "@/components/brand/blocks/CtaBlockSplit";
import { FooterBlockDefault } from "@/components/brand/blocks/FooterBlockDefault";
import { FooterBlockMinimal } from "@/components/brand/blocks/FooterBlockMinimal";
import type { ThemeBlock, BrandContentBlock } from "@/lib/brandBlocks";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { BrandBlockRenderContext } from "@/components/brand/blocks/types";
import { resolveTypographyStyle } from "@/lib/blockTypography";

/** Timpa warna tema dengan override warna per-section, kalau diisi. */
function effectiveTheme(theme: CategoryTheme, override: ThemeBlock["colorOverride"]): CategoryTheme {
  if (!override.accent && !override.background && !override.text) return theme;
  return {
    ...theme,
    accent: override.accent ?? theme.accent,
    band: override.background ?? theme.band,
    bandText: override.text ?? theme.bandText,
  };
}

/** Gabungkan struktur/gaya Theme (variant, warna, tipografi) dengan konten Brand (wording/gambar)
 * yang cocok id-nya, lalu render section-nya. */
export function renderBrandBlock(themeBlock: ThemeBlock, contentBlock: BrandContentBlock, ctx: BrandBlockRenderContext) {
  const theme = effectiveTheme(ctx.theme, themeBlock.colorOverride);
  const style = resolveTypographyStyle(themeBlock.style);

  switch (themeBlock.type) {
    case "hero": {
      if (contentBlock.type !== "hero") return null;
      return themeBlock.variant === "centered"
        ? createElement(HeroBlockCentered, { data: contentBlock.data, theme, products: ctx.heroProducts, style })
        : createElement(HeroBlock, { data: contentBlock.data, theme, products: ctx.heroProducts, style });
    }
    case "story": {
      if (contentBlock.type !== "story") return null;
      return themeBlock.variant === "stacked"
        ? createElement(StoryBlockStacked, { data: contentBlock.data, theme, style })
        : createElement(StoryBlock, { data: contentBlock.data, theme, style });
    }
    case "featuredProducts": {
      if (contentBlock.type !== "featuredProducts") return null;
      return themeBlock.variant === "carousel"
        ? createElement(FeaturedProductsBlockCarousel, { data: contentBlock.data, theme, products: ctx.featuredProducts, style })
        : createElement(FeaturedProductsBlock, { data: contentBlock.data, theme, products: ctx.featuredProducts, style });
    }
    case "allProducts": {
      if (contentBlock.type !== "allProducts") return null;
      const props = {
        data: contentBlock.data,
        theme,
        style,
        brandSlug: ctx.brandSlug,
        page: ctx.allProductsPage,
        categories: ctx.categories,
      };
      return themeBlock.variant === "compact"
        ? createElement(AllProductsBlockCompact, props)
        : createElement(AllProductsBlock, props);
    }
    case "gallery": {
      if (contentBlock.type !== "gallery") return null;
      return themeBlock.variant === "masonry"
        ? createElement(GalleryBlockMasonry, { data: contentBlock.data, theme, style })
        : createElement(GalleryBlock, { data: contentBlock.data, theme, style });
    }
    case "ingredients": {
      if (contentBlock.type !== "ingredients") return null;
      return themeBlock.variant === "list"
        ? createElement(IngredientsBlockList, { data: contentBlock.data, theme, style })
        : createElement(IngredientsBlock, { data: contentBlock.data, theme, style });
    }
    case "profileSpotlight": {
      if (contentBlock.type !== "profileSpotlight") return null;
      return themeBlock.variant === "centered"
        ? createElement(ProfileSpotlightBlockCentered, { data: contentBlock.data, theme, style })
        : createElement(ProfileSpotlightBlock, { data: contentBlock.data, theme, style });
    }
    case "testimonial": {
      if (contentBlock.type !== "testimonial") return null;
      return themeBlock.variant === "single"
        ? createElement(TestimonialBlockSingle, { data: contentBlock.data, theme, style })
        : createElement(TestimonialBlock, { data: contentBlock.data, theme, style });
    }
    case "cta": {
      if (contentBlock.type !== "cta") return null;
      return themeBlock.variant === "split"
        ? createElement(CtaBlockSplit, { data: contentBlock.data, theme, style })
        : createElement(CtaBlock, { data: contentBlock.data, theme, style });
    }
    case "footer": {
      if (contentBlock.type !== "footer") return null;
      return themeBlock.variant === "minimal"
        ? createElement(FooterBlockMinimal, { data: contentBlock.data, theme, style })
        : createElement(FooterBlockDefault, { data: contentBlock.data, theme, style });
    }
  }
}
