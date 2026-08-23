import Link from "next/link";
import { Star } from "lucide-react";
import type { FeaturedReview } from "@/lib/products";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { HomeSectionHeading } from "@/components/homepage/HomeSectionHeading";

export function TestimonialsSection({
  title = "Apa Kata Pelanggan Kami",
  eyebrow = "Testimoni",
  reviews,
}: {
  title?: string;
  eyebrow?: string;
  reviews: FeaturedReview[];
}) {
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <HomeSectionHeading eyebrow={eyebrow} title={title} align="center" />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {reviews.map((review, index) => (
          <ScrollReveal key={review.id} delay={(index % 4) * 60}>
            <div className="flex h-full flex-col gap-3 rounded-2xl bg-cream-50 p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-950 text-sm font-bold text-white">
                    {review.reviewerName.charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink-950">{review.reviewerName}</p>
                    <p className="truncate text-xs text-ink-500">Pembeli {review.productName}</p>
                  </div>
                </div>

                <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-1 text-xs font-bold text-ink-900 shadow-sm">
                  <Star size={11} className="fill-accent-400 text-accent-400" />
                  {review.rating.toFixed(1)}
                </span>
              </div>

              <p className="line-clamp-4 text-sm leading-relaxed text-ink-700">&ldquo;{review.comment}&rdquo;</p>

              <Link
                href={`/produk/${review.productSlug}`}
                className="mt-auto text-xs font-semibold text-brand-600 underline decoration-brand-400 underline-offset-4 transition hover:text-brand-700"
              >
                Lihat Produk
              </Link>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
