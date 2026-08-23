import type { CSSProperties } from "react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { FooterBlockData } from "@/lib/brandBlocks";

export function FooterBlockDefault({
  data,
  theme,
  style,
}: {
  data: FooterBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  return (
    <footer className="border-t border-ink-900/8 px-6 py-10 sm:px-10">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
        {data.text && (
          <p className="max-w-xl text-xs leading-relaxed text-ink-500" style={style}>
            {data.text}
          </p>
        )}
        {(data.contactWhatsapp || data.contactEmail) && (
          <div
            className="flex flex-wrap items-center justify-center gap-4 text-sm font-medium"
            style={{ color: theme.accent, ...style }}
          >
            {data.contactWhatsapp && <span>WhatsApp: {data.contactWhatsapp}</span>}
            {data.contactEmail && <span>Email: {data.contactEmail}</span>}
          </div>
        )}
      </div>
    </footer>
  );
}
