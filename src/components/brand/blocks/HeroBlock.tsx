import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight, Sparkle } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { HeroBlockData } from "@/lib/brandBlocks";
import type { ProductCardData } from "@/lib/products";
import { isDarkColor } from "@/lib/color";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";
import { BlobBackdrop } from "@/components/brand/blocks/BlobBackdrop";
import { HeroScrollCue } from "@/components/brand/blocks/HeroScrollCue";

const SPARKLE_POSITIONS = [
  { top: "12%", left: "8%", size: 16, duration: "6s", delay: "0s" },
  { top: "22%", left: "88%", size: 12, duration: "7.5s", delay: "1.2s" },
  { top: "78%", left: "14%", size: 14, duration: "8s", delay: "0.6s" },
  { top: "68%", left: "92%", size: 18, duration: "6.5s", delay: "2s" },
];

const SHOWCASE_LAYOUT = [
  { wrapper: "absolute inset-0 m-auto h-[64%] w-[64%] z-30", rotate: "-rotate-3", duration: "6s", delay: "0s" },
  { wrapper: "absolute right-0 top-0 h-[42%] w-[42%] z-20", rotate: "rotate-6", duration: "7.5s", delay: "0.8s" },
  { wrapper: "absolute left-0 bottom-2 h-[40%] w-[40%] z-20", rotate: "-rotate-6", duration: "8s", delay: "1.4s" },
  { wrapper: "absolute right-2 bottom-0 h-[32%] w-[32%] z-10", rotate: "rotate-3", duration: "6.8s", delay: "0.4s" },
];

export function HeroBlock({
  data,
  theme,
  products,
  style,
}: {
  data: HeroBlockData;
  theme: CategoryTheme;
  products: ProductCardData[];
  style?: CSSProperties;
}) {
  const accent =
    data.accentColor || products.find((p) => p.dominantColor)?.dominantColor || theme.accent;
  const bandText = isDarkColor(accent) ? "#fdfcf8" : "#201a12";
  const bandBg = `color-mix(in srgb, ${accent} 14%, white)`;

  return (
    <section className="relative overflow-hidden rounded-3xl" style={{ backgroundColor: bandBg }}>
      <BlobBackdrop color={accent} />

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {SPARKLE_POSITIONS.map((s, i) => (
          <Sparkle
            key={i}
            size={s.size}
            className="absolute opacity-40"
            style={{
              top: s.top,
              left: s.left,
              color: accent,
              animation: `float-y ${s.duration} ease-in-out infinite`,
              animationDelay: s.delay,
            }}
          />
        ))}
      </div>

      <div className="relative grid grid-cols-1 items-center gap-8 px-6 py-12 sm:px-10 sm:py-16 lg:grid-cols-2 lg:py-20">
        <div>
          <ScrollReveal>
            <Eyebrow theme={theme} tone="on-band">
              Merek Pilihan
            </Eyebrow>
          </ScrollReveal>

          {data.heading && (
            <ScrollReveal delay={80}>
              <h1
                className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
                style={{ color: bandText, ...style }}
              >
                {data.heading}
              </h1>
            </ScrollReveal>
          )}

          {data.subheading && (
            <ScrollReveal delay={160}>
              <p className="mt-5 max-w-md text-base leading-relaxed" style={{ color: bandText, opacity: 0.75, ...style }}>
                {data.subheading}
              </p>
            </ScrollReveal>
          )}

          {data.ctaLabel && data.ctaHref && (
            <ScrollReveal delay={240}>
              <Link
                href={data.ctaHref}
                className="group mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.97]"
                style={{ backgroundColor: accent, boxShadow: `0 12px 32px -12px ${accent}` }}
              >
                {data.ctaLabel}
                <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </ScrollReveal>
          )}
        </div>

        {products.length > 0 && (
          <ScrollReveal delay={120} className="relative aspect-square w-full sm:aspect-[4/3]">
            {products.slice(0, 4).map((product, index) => {
              const layout = SHOWCASE_LAYOUT[index];
              return (
                <div
                  key={product.id}
                  className={layout.wrapper}
                  style={{ animation: `float-y ${layout.duration} ease-in-out infinite`, animationDelay: layout.delay }}
                >
                  <Link
                    href={`/produk/${product.slug}`}
                    className={`group relative block h-full w-full ${layout.rotate} transition-transform duration-500 hover:rotate-0 hover:scale-105`}
                  >
                    <div
                      className="absolute inset-3 -z-10 rounded-full opacity-35 blur-2xl"
                      style={{ backgroundColor: product.dominantColor || accent }}
                      aria-hidden
                    />
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      sizes="(min-width: 1024px) 30vw, 45vw"
                      priority={index === 0}
                      className="object-contain drop-shadow-2xl"
                    />
                  </Link>
                </div>
              );
            })}
          </ScrollReveal>
        )}
      </div>

      <HeroScrollCue color={bandText} />
    </section>
  );
}
