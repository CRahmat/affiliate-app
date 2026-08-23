import { HeaderClassic } from "./HeaderClassic";
import { HeaderBold } from "./HeaderBold";
import { HeaderMinimal } from "./HeaderMinimal";

export type HeaderVariantProps = { siteName: string; accent: string };

export function renderHeaderVariant(key: string, props: HeaderVariantProps) {
  switch (key) {
    case "bold":
      return <HeaderBold {...props} />;
    case "minimal":
      return <HeaderMinimal {...props} />;
    case "classic":
    default:
      return <HeaderClassic {...props} />;
  }
}
