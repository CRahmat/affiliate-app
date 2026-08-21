import { createElement } from "react";
import { StandardTemplate } from "@/components/catalog/product-detail/templates/StandardTemplate";
import { VisualTemplate } from "@/components/catalog/product-detail/templates/VisualTemplate";
import { SpecTemplate } from "@/components/catalog/product-detail/templates/SpecTemplate";
import type { ProductTemplateProps } from "@/components/catalog/product-detail/templates/types";

export function renderProductTemplate(key: string, props: ProductTemplateProps) {
  switch (key) {
    case "visual":
      return createElement(VisualTemplate, props);
    case "spec":
      return createElement(SpecTemplate, props);
    default:
      return createElement(StandardTemplate, props);
  }
}
