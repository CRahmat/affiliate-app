import { Star, Quote } from "lucide-react";
import type { ProductDetailData } from "@/lib/products";
import { getCategoryTheme } from "@/lib/categoryThemes";

const dateFormatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" });

export function ProductReviews({ product }: { product: ProductDetailData }) {
  if (product.reviews.length === 0) return null;
  const theme = getCategoryTheme(product.category.themeKey);
  const textColor = theme.mode === "dark" ? theme.bandText : "#201a12";

  return (
    <div className="overflow-hidden rounded-3xl px-5 py-8 sm:px-8 sm:py-10" style={{ backgroundColor: theme.band }}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: theme.accent }}>
            Cerita Pembeli
          </p>
          <h2 className="mt-1 text-xl font-extrabold" style={{ color: textColor }}>
            Yang Mereka Bilang
          </h2>
        </div>
        {product.ratingAverage !== null && (
          <span
            className="flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-sm font-bold"
            style={{ color: textColor }}
          >
            <Star size={14} className="fill-accent-400 text-accent-400" />
            {product.ratingAverage.toFixed(1)}
            <span className="text-xs font-normal opacity-60">({product.ratingCount})</span>
          </span>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {product.reviews.map((review) => (
          <div key={review.id} className="flex flex-col gap-3 rounded-2xl bg-white/90 p-5 shadow-sm">
            <Quote size={22} style={{ color: theme.accent }} className="opacity-70" />
            <p className="text-sm leading-relaxed text-ink-700">{review.comment}</p>
            <div className="mt-auto flex items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ backgroundColor: theme.accent }}
                >
                  {review.reviewerName.charAt(0).toUpperCase()}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">{review.reviewerName}</p>
                  <p className="text-xs text-ink-400">{dateFormatter.format(review.reviewedAt)}</p>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    className={i < review.rating ? "fill-accent-400 text-accent-400" : "text-ink-400/30"}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
