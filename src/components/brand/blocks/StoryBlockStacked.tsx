import Image from "next/image";
import type { CSSProperties } from "react";
import { Quote } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { StoryBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function StoryBlockStacked({
  data,
  theme,
  style,
}: {
  data: StoryBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      <ScrollReveal className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
        <Eyebrow theme={theme}>Cerita Merek</Eyebrow>
        <Quote size={32} className="opacity-15" style={{ color: theme.accent }} aria-hidden />
        {data.heading && (
          <h2
            className="text-2xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-3xl"
            style={style}
          >
            {data.heading}
          </h2>
        )}
        {data.imageUrl && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl shadow-lg shadow-ink-900/10">
            <Image src={data.imageUrl} alt={data.heading || "Cerita merek"} fill sizes="100vw" className="object-cover" />
          </div>
        )}
        {data.body && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600 sm:text-base" style={style}>
            {data.body}
          </p>
        )}
        <div className="h-1.5 w-20 rounded-full" style={{ backgroundColor: theme.accent }} />
      </ScrollReveal>
    </section>
  );
}
