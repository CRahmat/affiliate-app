import { createElement } from "react";
import { HeroBlock } from "@/components/page/blocks/HeroBlock";
import { HeroBlockCentered } from "@/components/page/blocks/HeroBlockCentered";
import { StoryBlock } from "@/components/page/blocks/StoryBlock";
import { StoryBlockStacked } from "@/components/page/blocks/StoryBlockStacked";
import { FeaturedProductsBlock } from "@/components/page/blocks/FeaturedProductsBlock";
import { FeaturedProductsBlockCarousel } from "@/components/page/blocks/FeaturedProductsBlockCarousel";
import { AllProductsBlock } from "@/components/page/blocks/AllProductsBlock";
import { AllProductsBlockCompact } from "@/components/page/blocks/AllProductsBlockCompact";
import { GalleryBlock } from "@/components/page/blocks/GalleryBlock";
import { GalleryBlockMasonry } from "@/components/page/blocks/GalleryBlockMasonry";
import { IngredientsBlock } from "@/components/page/blocks/IngredientsBlock";
import { IngredientsBlockList } from "@/components/page/blocks/IngredientsBlockList";
import { ProfileSpotlightBlock } from "@/components/page/blocks/ProfileSpotlightBlock";
import { ProfileSpotlightBlockCentered } from "@/components/page/blocks/ProfileSpotlightBlockCentered";
import { TestimonialBlock } from "@/components/page/blocks/TestimonialBlock";
import { TestimonialBlockSingle } from "@/components/page/blocks/TestimonialBlockSingle";
import { CtaBlock } from "@/components/page/blocks/CtaBlock";
import { CtaBlockSplit } from "@/components/page/blocks/CtaBlockSplit";
import { FooterBlockDefault } from "@/components/page/blocks/FooterBlockDefault";
import { FooterBlockMinimal } from "@/components/page/blocks/FooterBlockMinimal";
import type { ThemeBlock, PageContentBlock } from "@/lib/pageBlocks";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { PageBlockRenderContext } from "@/components/page/blocks/types";
import { resolveTypographyStyle } from "@/lib/blockTypography";
import { contentWidthStyle } from "@/lib/blockLayout";
import { CustomComponentRenderer } from "@/components/platform/CustomComponentRenderer";
import { substituteFieldPlaceholders } from "@/lib/componentUpload/renderCustomComponent";
import { parseFieldSchema } from "@/lib/customComponentFields";
import { renderHeaderVariant } from "@/components/catalog/headers";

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

/** Gabungkan struktur/gaya Theme (variant, warna, tipografi) dengan konten Page (wording/gambar)
 * yang cocok id-nya, lalu render section-nya. */
export function renderPageBlock(themeBlock: ThemeBlock, contentBlock: PageContentBlock, ctx: PageBlockRenderContext) {
  const rendered = renderBlockElement(themeBlock, contentBlock, ctx);
  return wrapWithContentWidth(rendered, themeBlock.contentWidth);
}

/** Render section "header" — beda dari section lain karena tidak punya `PageContentBlock`
 * (tanpa wording yang diisi admin tenant, lihat komentar `ThemeBlockType` di pageBlocks.ts). */
export function renderHeaderBlock(themeBlock: ThemeBlock, ctx: PageBlockRenderContext) {
  if (themeBlock.type !== "header") return null;
  const theme = effectiveTheme(ctx.theme, themeBlock.colorOverride);
  const rendered = renderHeaderVariant(themeBlock.variant, { siteName: ctx.siteName, accent: theme.accent });
  return wrapWithContentWidth(rendered, themeBlock.contentWidth);
}

function wrapWithContentWidth(rendered: ReturnType<typeof renderBlockElement>, contentWidth: ThemeBlock["contentWidth"]) {
  if (!rendered) return null;
  const widthStyle = contentWidthStyle(contentWidth);
  if (Object.keys(widthStyle).length === 0) return rendered;
  return createElement("div", { style: widthStyle }, rendered);
}

function renderBlockElement(themeBlock: ThemeBlock, contentBlock: PageContentBlock, ctx: PageBlockRenderContext) {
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
        pageSlug: ctx.pageSlug,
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
    case "custom": {
      if (contentBlock.type !== "custom") return null;
      const component = ctx.customComponents?.[contentBlock.componentId];
      if (!component) return null;
      const fields = parseFieldSchema(component.fieldSchema);
      const html = substituteFieldPlaceholders(component.htmlTemplate ?? "", contentBlock.data, fields);
      return createElement(CustomComponentRenderer, { html, css: component.cssSource ?? "" });
    }
  }
}
