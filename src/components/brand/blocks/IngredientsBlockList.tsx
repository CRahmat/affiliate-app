import Image from "next/image";
import type { CSSProperties } from "react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { IngredientsBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function IngredientsBlockList({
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
        <ScrollReveal className="mb-8 text-center">
          <Eyebrow theme={theme}>Bahan & Komposisi</Eyebrow>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl" style={style}>
            {data.heading}
          </h2>
        </ScrollReveal>
      )}

      <div className="mx-auto flex max-w-2xl flex-col divide-y divide-ink-900/8 rounded-2xl bg-cream-50 ring-1 ring-ink-900/5">
        {data.items.map((item, index) => (
          <ScrollReveal key={index} delay={(index % 4) * 60}>
            <div className="flex items-center gap-4 p-4">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                style={{ backgroundColor: theme.accent }}
              >
                {index + 1}
              </span>
              {item.imageUrl && (
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                  <Image src={item.imageUrl} alt={item.name} fill sizes="48px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink-900">{item.name}</p>
                <p className="mt-0.5 line-clamp-1 text-xs leading-relaxed text-ink-500">{item.description}</p>
              </div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
