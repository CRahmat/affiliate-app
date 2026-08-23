import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { CtaBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { BlobBackdrop } from "@/components/brand/blocks/BlobBackdrop";

export function CtaBlock({
  data,
  theme,
  style,
}: {
  data: CtaBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  if (!data.heading) return null;

  return (
    <section className="px-6 py-10 sm:px-10 sm:py-14">
      <ScrollReveal
        className="relative flex flex-col items-center gap-4 overflow-hidden rounded-[2rem] px-6 py-14 text-center sm:px-12"
        style={{ backgroundColor: theme.band }}
      >
        <BlobBackdrop color={theme.accent} />

        <h2
          className="relative text-2xl font-extrabold tracking-tight sm:text-3xl"
          style={{ color: theme.bandText, ...style }}
        >
          {data.heading}
        </h2>
        {data.subheading && (
          <p className="relative max-w-md text-sm" style={{ color: theme.bandText, opacity: 0.75, ...style }}>
            {data.subheading}
          </p>
        )}
        {data.buttonLabel && data.buttonHref && (
          <Link
            href={data.buttonHref}
            className="group relative mt-2 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.97]"
            style={
              {
                backgroundColor: theme.accent,
                boxShadow: `0 12px 32px -12px ${theme.accent}`,
                "--pulse-color": theme.accent,
                animation: "pulse-ring 2.2s cubic-bezier(0.4,0,0.6,1) infinite",
              } as CSSProperties
            }
          >
            {data.buttonLabel}
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        )}
      </ScrollReveal>
    </section>
  );
}
