"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import type { FeaturedReview } from "@/lib/products";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

export function SarabTestimonials({ reviews }: { reviews: FeaturedReview[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  if (reviews.length === 0) return null;

  function scrollBy(direction: 1 | -1) {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollBy({ left: direction * node.clientWidth * 0.85, behavior: "smooth" });
  }

  return (
    <section className="bg-cream-100 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading script="What People Say" title="Kata" highlight="Pelanggan Kami" />

        <div className="relative">
          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {reviews.map((review) => (
              <div
                key={review.id}
                className="w-[85%] shrink-0 snap-start rounded-2xl bg-white p-6 shadow-sm sm:w-[46%] lg:w-[31%]"
              >
                <Quote size={26} className="text-brand-100" />
                <div className="mt-2 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      className={i < review.rating ? "fill-accent-400 text-accent-400" : "text-ink-400/30"}
                    />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-ink-700">&ldquo;{review.comment}&rdquo;</p>
                <div className="mt-5 flex items-center gap-3 border-t border-ink-900/10 pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-accent-500 text-sm font-bold text-white">
                    {review.reviewerName.charAt(0)}
                  </span>
                  <div>
                    <div className="text-sm font-bold text-ink-950">{review.reviewerName}</div>
                    <div className="text-xs text-ink-400">Pembeli {review.productName}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {reviews.length > 1 && (
            <div className="mt-5 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Sebelumnya"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-700 shadow-sm transition hover:bg-brand-50"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Berikutnya"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-700 shadow-sm transition hover:bg-brand-50"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
