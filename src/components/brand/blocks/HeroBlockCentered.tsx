import Link from "next/link";
import type { CSSProperties } from "react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { HeroBlockData } from "@/lib/brandBlocks";
import type { ProductCardData } from "@/lib/products";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function HeroBlockCentered({
  data,
  theme,
  style,
}: {
  data: HeroBlockData;
  theme: CategoryTheme;
  products: ProductCardData[];
  style?: CSSProperties;
}) {
  const accent = data.accentColor ?? theme.accent;

  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      <ScrollReveal
        className="relative flex flex-col items-center gap-4 overflow-hidden rounded-[2rem] px-6 py-16 text-center sm:px-12"
        style={{ backgroundColor: theme.band }}
      >
        <Eyebrow theme={theme} tone="on-band">
          Pilihan Terbaik
        </Eyebrow>
        {data.heading && (
          <h1
            className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
            style={{ color: theme.bandText, ...style }}
          >
            {data.heading}
          </h1>
        )}
        {data.subheading && (
          <p className="max-w-xl text-sm sm:text-base" style={{ color: theme.bandText, opacity: 0.8, ...style }}>
            {data.subheading}
          </p>
        )}
        {data.ctaLabel && data.ctaHref && (
          <Link
            href={data.ctaHref}
            className="mt-2 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5"
            style={{ backgroundColor: accent }}
          >
            {data.ctaLabel}
          </Link>
        )}
      </ScrollReveal>
    </section>
  );
}
