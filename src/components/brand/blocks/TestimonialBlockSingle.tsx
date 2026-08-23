import type { CSSProperties } from "react";
import { Star, Quote } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { TestimonialBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function TestimonialBlockSingle({
  data,
  theme,
  style,
}: {
  data: TestimonialBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  if (data.items.length === 0) return null;
  const item = data.items[0];

  return (
    <section className="relative overflow-hidden px-6 py-14 sm:px-10 sm:py-20" style={{ backgroundColor: theme.accentSoft }}>
      <ScrollReveal className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
        {data.heading && (
          <>
            <Eyebrow theme={theme}>Testimoni</Eyebrow>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl" style={style}>
              {data.heading}
            </h2>
          </>
        )}
        <Quote size={32} style={{ color: theme.accent }} aria-hidden />
        <p className="text-lg italic leading-relaxed text-ink-700 sm:text-xl" style={style}>
          &ldquo;{item.quote}&rdquo;
        </p>
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
            style={{ backgroundColor: theme.accent }}
            aria-hidden
          >
            {item.name.charAt(0).toUpperCase()}
          </span>
          <div className="text-left">
            <p className="text-sm font-semibold text-ink-900">{item.name}</p>
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={12} className={i < item.rating ? "fill-accent-400 text-accent-400" : "text-ink-900/15"} />
              ))}
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
