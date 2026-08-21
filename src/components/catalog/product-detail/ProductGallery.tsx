"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCategoryTheme } from "@/lib/categoryThemes";

export function ProductGallery({
  images,
  alt,
  emphasize = false,
  themeKey,
}: {
  images: string[];
  alt: string;
  emphasize?: boolean;
  themeKey: string;
}) {
  const [active, setActive] = useState(0);
  const theme = getCategoryTheme(themeKey);
  const slides = images.length > 0 ? images : ["/placeholder.png"];

  function prev() {
    setActive((i) => (i - 1 + slides.length) % slides.length);
  }

  function next() {
    setActive((i) => (i + 1) % slides.length);
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        className={`group relative overflow-hidden rounded-2xl bg-ink-900/5 ring-1 ring-ink-900/5 ${
          emphasize ? "aspect-[4/5]" : "aspect-square"
        }`}
      >
        <Image
          src={slides[active]}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 45vw, 90vw"
          priority
          className="object-cover"
        />
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Foto sebelumnya"
              className="absolute left-2 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-2 text-ink-900 opacity-0 shadow-sm transition group-hover:opacity-100"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Foto berikutnya"
              className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 p-2 text-ink-900 opacity-0 shadow-sm transition group-hover:opacity-100"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
              {slides.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all ${
                    i === active ? "w-4 bg-white" : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {slides.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              style={{ boxShadow: i === active ? `0 0 0 2px ${theme.accent}` : undefined }}
              className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl ring-2 transition ${
                i === active ? "ring-transparent" : "ring-transparent hover:ring-ink-900/15"
              }`}
            >
              <Image src={src} alt={`${alt} ${i + 1}`} fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
