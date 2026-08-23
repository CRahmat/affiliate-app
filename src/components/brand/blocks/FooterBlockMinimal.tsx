import type { CSSProperties } from "react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { FooterBlockData } from "@/lib/brandBlocks";

export function FooterBlockMinimal({
  data,
  theme,
  style,
}: {
  data: FooterBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  return (
    <footer className="px-6 py-6 text-center sm:px-10">
      {data.text ? (
        <p className="text-xs text-ink-400" style={style}>
          {data.text}
        </p>
      ) : (
        <p className="text-xs text-ink-400" style={{ color: theme.accent, ...style }}>
          &middot;
        </p>
      )}
    </footer>
  );
}
