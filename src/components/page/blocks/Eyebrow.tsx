import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";

export function Eyebrow({
  children,
  theme,
  tone = "light",
}: {
  children: ReactNode;
  theme: CategoryTheme;
  tone?: "light" | "on-band";
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em]"
      style={
        tone === "on-band"
          ? { backgroundColor: "color-mix(in srgb, currentColor 14%, transparent)", color: theme.bandText }
          : { backgroundColor: theme.accentSoft, color: theme.accent }
      }
    >
      <Sparkles size={12} />
      {children}
    </span>
  );
}
