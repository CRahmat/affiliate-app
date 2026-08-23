import Image from "next/image";
import type { CSSProperties } from "react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { IngredientsBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function IngredientsBlock({
  data,
  theme,
  style,
}: {
  data: IngredientsBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  if (data.items.length === 0) return null;

  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      {data.heading && (
        <ScrollReveal className="mb-10 text-center">
          <Eyebrow theme={theme}>Bahan & Komposisi</Eyebrow>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl" style={style}>
            {data.heading}
          </h2>
        </ScrollReveal>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((item, index) => (
          <ScrollReveal key={index} delay={(index % 3) * 80}>
            <div className="flex items-center gap-4 rounded-2xl bg-cream-50 p-5 ring-1 ring-ink-900/5">
              {item.imageUrl && (
                <div
                  className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2"
                  style={{ borderColor: theme.accent }}
                >
                  <Image src={item.imageUrl} alt={item.name} fill sizes="56px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-900">{item.name}</p>
                <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-ink-500">{item.description}</p>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
