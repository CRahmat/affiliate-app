"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

type GalleryItem = { name: string; imageUrl: string };

export function SarabGallery({ items }: { items: GalleryItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <section className="bg-white px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading script="Food Showcase" title="Galeri" highlight="Kami" />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item, i) => (
            <ScrollReveal key={item.imageUrl} delay={(i % 5) * 60}>
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                className="group relative block aspect-square w-full overflow-hidden rounded-2xl"
              >
                <Image src={item.imageUrl} alt={item.name} fill sizes="220px" className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 flex items-center justify-center bg-ink-950/0 text-white opacity-0 transition group-hover:bg-ink-950/40 group-hover:opacity-100">
                  <span className="flex items-center gap-1.5 text-xs font-semibold">
                    <Expand size={13} /> {item.name}
                  </span>
                </div>
              </button>
            </ScrollReveal>
          ))}
        </div>
      </div>

      {openIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/85 p-4"
          onClick={() => setOpenIndex(null)}
        >
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            aria-label="Tutup"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white"
          >
            <X size={18} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpenIndex((i) => (i === null ? null : (i - 1 + items.length) % items.length));
            }}
            aria-label="Sebelumnya"
            className="absolute left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white sm:left-8"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="relative aspect-[4/3] w-full max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <Image src={items[openIndex].imageUrl} alt={items[openIndex].name} fill sizes="700px" className="object-contain" />
            <p className="mt-3 text-center text-sm font-semibold text-white">{items[openIndex].name}</p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpenIndex((i) => (i === null ? null : (i + 1) % items.length));
            }}
            aria-label="Berikutnya"
            className="absolute right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white sm:right-8"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
