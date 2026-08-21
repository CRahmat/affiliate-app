import { Sparkles } from "lucide-react";
import { getCategoryTheme } from "@/lib/categoryThemes";

export function ProductHighlights({
  highlights,
  themeKey,
}: {
  highlights: string[];
  themeKey: string;
}) {
  if (highlights.length === 0) return null;
  const theme = getCategoryTheme(themeKey);

  return (
    <div className="flex flex-wrap gap-2.5">
      {highlights.map((point, i) => (
        <span
          key={i}
          className="flex items-center gap-2 rounded-full py-2 pl-2.5 pr-4 text-sm font-medium"
          style={{ backgroundColor: theme.accentSoft, color: theme.mode === "dark" ? theme.bandText : "#201a12" }}
        >
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: theme.accent }}
          >
            <Sparkles size={13} className="text-white" />
          </span>
          {point}
        </span>
      ))}
    </div>
  );
}
