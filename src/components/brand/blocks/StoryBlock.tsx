import Image from "next/image";
import type { CSSProperties } from "react";
import { Quote } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { StoryBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function StoryBlock({
  data,
  theme,
  style,
}: {
  data: StoryBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  const imageFirst = data.imagePosition === "left";

  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
        {data.imageUrl && (
          <ScrollReveal
            className={`relative ${imageFirst ? "lg:order-1" : "lg:order-2"}`}
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-[2rem] shadow-xl shadow-ink-900/10 sm:aspect-[4/3]">
              <Image
                src={data.imageUrl}
                alt={data.heading || "Cerita merek"}
                fill
                sizes="(min-width: 1024px) 50vw, 92vw"
                className="object-cover transition-transform duration-700 ease-out hover:scale-105"
              />
            </div>
            <div
              className="absolute -bottom-5 -right-5 -z-10 h-full w-full rounded-[2rem]"
              style={{ backgroundColor: theme.accentSoft }}
              aria-hidden
            />
          </ScrollReveal>
        )}

        <ScrollReveal delay={100} className={imageFirst ? "lg:order-2" : "lg:order-1"}>
          <Eyebrow theme={theme}>Cerita Merek</Eyebrow>
          <Quote
            size={36}
            className="mt-5 opacity-15"
            style={{ color: theme.accent }}
            aria-hidden
          />
          {data.heading && (
            <h2
              className="-mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-3xl"
              style={style}
            >
              {data.heading}
            </h2>
          )}
          {data.body && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-600 sm:text-base" style={style}>
              {data.body}
            </p>
          )}
          <div className="mt-6 h-1.5 w-20 rounded-full" style={{ backgroundColor: theme.accent }} />
        </ScrollReveal>
      </div>
    </section>
  );
}
