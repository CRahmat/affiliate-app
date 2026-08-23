import Image from "next/image";
import type { CSSProperties } from "react";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { GalleryBlockData } from "@/lib/brandBlocks";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { Eyebrow } from "@/components/brand/blocks/Eyebrow";

export function GalleryBlockMasonry({
  data,
  theme,
  style,
}: {
  data: GalleryBlockData;
  theme: CategoryTheme;
  style?: CSSProperties;
}) {
  if (data.images.length === 0) return null;

  return (
    <section className="px-6 py-14 sm:px-10 sm:py-20">
      {data.heading && (
        <ScrollReveal className="mb-10 text-center">
          <Eyebrow theme={theme}>Galeri</Eyebrow>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl" style={style}>
            {data.heading}
          </h2>
        </ScrollReveal>
      )}

      <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
        {data.images.map((url, index) => (
          <ScrollReveal key={`${url}-${index}`} delay={(index % 4) * 70} className="mb-3 break-inside-avoid">
            <div
              className="group relative w-full overflow-hidden rounded-2xl"
              style={{ aspectRatio: index % 3 === 0 ? "3/4" : "1/1" }}
            >
              <Image
                src={url}
                alt={`${data.heading || "Galeri"} ${index + 1}`}
                fill
                sizes="(min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
