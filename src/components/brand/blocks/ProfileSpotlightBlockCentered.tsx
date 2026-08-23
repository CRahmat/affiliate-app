import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { ProfileSpotlightBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function ProfileSpotlightBlockCentered({
  data,
  theme,
  style,
}: {
  data: ProfileSpotlightBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  if (!data.name && !data.body) return null;

  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      <ScrollReveal className="mx-auto flex max-w-lg flex-col items-center gap-4 text-center">
        {data.imageUrl && (
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full shadow-lg shadow-ink-900/10">
            <Image src={data.imageUrl} alt={data.name} fill sizes="112px" className="object-cover" />
          </div>
        )}
        {data.role && (
          <span
            className="rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em]"
            style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
          >
            {data.role}
          </span>
        )}
        <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-3xl" style={style}>
          {data.name}
        </h2>
        {data.body && (
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink-600" style={style}>
            {data.body}
          </p>
        )}
        {data.ctaLabel && data.ctaHref && (
          <Link
            href={data.ctaHref}
            className="group mt-2 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            style={{ backgroundColor: theme.accent }}
          >
            {data.ctaLabel}
            <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        )}
      </ScrollReveal>
    </section>
  );
}
