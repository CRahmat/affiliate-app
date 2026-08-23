import type { CSSProperties } from "react";
import { Star, Quote } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { TestimonialBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function TestimonialBlock({
  data,
  theme,
  style,
}: {
  data: TestimonialBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  if (data.items.length === 0) return null;

  return (
    <section className="relative overflow-hidden px-6 py-14 sm:px-10 sm:py-20" style={{ backgroundColor: theme.accentSoft }}>
      {data.heading && (
        <ScrollReveal className="mb-10 text-center">
          <Eyebrow theme={theme}>Testimoni</Eyebrow>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl" style={style}>
            {data.heading}
          </h2>
        </ScrollReveal>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((item, index) => (
          <ScrollReveal key={index} delay={index * 90}>
            <div className="group relative flex h-full flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm shadow-ink-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
              <Quote size={26} className="opacity-20" style={{ color: theme.accent }} aria-hidden />
              <p className="flex-1 text-sm italic leading-relaxed text-ink-700">&ldquo;{item.quote}&rdquo;</p>
              <div className="flex items-center gap-3 border-t border-ink-900/8 pt-4">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: theme.accent }}
                  aria-hidden
                >
                  {item.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink-900">{item.name}</p>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={i < item.rating ? "fill-accent-400 text-accent-400" : "text-ink-900/15"}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
