import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { CtaBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function CtaBlockSplit({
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
        className="flex flex-col items-center justify-between gap-6 rounded-[2rem] px-6 py-10 sm:flex-row sm:px-10"
        style={{ backgroundColor: theme.band }}
      >
        <div className="text-center sm:text-left">
          <h2
            className="text-xl font-extrabold tracking-tight sm:text-2xl"
            style={{ color: theme.bandText, ...style }}
          >
            {data.heading}
          </h2>
          {data.subheading && (
            <p className="mt-1.5 max-w-md text-sm" style={{ color: theme.bandText, opacity: 0.75, ...style }}>
              {data.subheading}
            </p>
          )}
        </div>
        {data.buttonLabel && data.buttonHref && (
          <Link
            href={data.buttonHref}
            className="group flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition duration-300 hover:-translate-y-0.5"
            style={{ backgroundColor: theme.accent }}
          >
            {data.buttonLabel}
            <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        )}
      </ScrollReveal>
    </section>
  );
}
