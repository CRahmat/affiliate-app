import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { ProfileSpotlightBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function ProfileSpotlightBlock({
  data,
  theme,
  style,
}: {
  data: ProfileSpotlightBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  if (!data.name && !data.body) return null;
  const imageFirst = data.imagePosition === "left";

  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
        {data.imageUrl && (
          <ScrollReveal className={`relative ${imageFirst ? "lg:order-1" : "lg:order-2"}`}>
            <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-[2rem] shadow-xl shadow-ink-900/10">
              <Image src={data.imageUrl} alt={data.name} fill sizes="(min-width: 1024px) 40vw, 80vw" className="object-cover" />
            </div>
            {data.badgeLabel && (
              <div
                className="absolute bottom-4 right-4 rounded-2xl bg-white px-4 py-2.5 text-xs font-bold shadow-lg sm:right-8"
                style={{ color: theme.accent }}
              >
                {data.badgeLabel}
              </div>
            )}
          </ScrollReveal>
        )}

        <ScrollReveal delay={100} className={imageFirst ? "lg:order-2" : "lg:order-1"}>
          {data.role && (
            <span
              className="inline-block rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em]"
              style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
            >
              {data.role}
            </span>
          )}
          <h2 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-ink-950 sm:text-3xl" style={style}>
            {data.name}
          </h2>
          {data.body && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-600" style={style}>
              {data.body}
            </p>
          )}
          {data.ctaLabel && data.ctaHref && (
            <Link
              href={data.ctaHref}
              className="group mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              style={{ backgroundColor: theme.accent }}
            >
              {data.ctaLabel}
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
