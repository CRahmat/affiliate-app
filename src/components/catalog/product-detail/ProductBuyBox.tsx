import Link from "next/link";
import { Star, ShieldCheck } from "lucide-react";
import type { ProductDetailData } from "@/lib/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { platformBadgeClass } from "@/lib/platformColors";
import { getCategoryTheme } from "@/lib/categoryThemes";
import { AffiliateLink } from "@/components/catalog/AffiliateLink";

export function ProductBuyBox({ product }: { product: ProductDetailData }) {
  const discount = discountPercent(product.price, product.compareAtPrice);
  const theme = getCategoryTheme(product.category.themeKey);

  return (
    <div className="flex flex-col gap-4 rounded-3xl bg-cream-50 p-6 ring-1 ring-ink-900/5">
      <div className="flex flex-wrap items-center gap-2">
        {product.platforms.map((p) => (
          <span
            key={p.platformId}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${platformBadgeClass(p.color)}`}
          >
            {p.name}
          </span>
        ))}
        {product.badge && (
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-white"
            style={{ backgroundColor: theme.accent }}
          >
            {product.badge}
          </span>
        )}
        {product.ratingAverage !== null && (
          <span className="flex items-center gap-1 text-xs font-medium text-ink-700">
            <Star size={13} className="fill-accent-400 text-accent-400" />
            {product.ratingAverage.toFixed(1)}
            <span className="text-ink-400">({product.ratingCount} review)</span>
          </span>
        )}
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: theme.accent }}>
        {product.category.name}
      </p>
      <h1 className="text-xl font-bold leading-snug text-ink-900 sm:text-2xl">{product.name}</h1>

      {product.brand && (
        <Link
          href={`/merk/${product.brand.slug}`}
          className="-mt-2 inline-flex w-fit items-center gap-1 text-xs font-medium text-ink-500 transition hover:text-ink-900"
        >
          Merek: <span className="underline">{product.brand.name}</span>
        </Link>
      )}

      <div className="flex items-baseline gap-2.5">
        <span className="text-2xl font-extrabold text-ink-900">{formatPrice(product.price)}</span>
        {product.compareAtPrice && (
          <span className="text-sm text-ink-500 line-through">{formatPrice(product.compareAtPrice)}</span>
        )}
        {discount && (
          <span
            className="rounded-full px-2 py-0.5 text-xs font-bold text-white"
            style={{ backgroundColor: theme.accent }}
          >
            Hemat {discount}%
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        {product.platforms.map((p) => (
          <AffiliateLink
            key={p.platformId}
            href={p.affiliateUrl}
            productId={product.id}
            platformId={p.platformId}
            className="inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-[0.98]"
            style={{ backgroundColor: theme.accent }}
          >
            Beli di {p.name}
          </AffiliateLink>
        ))}
      </div>

      <p className="flex items-center gap-1.5 text-xs text-ink-500">
        <ShieldCheck size={14} style={{ color: theme.accent }} />
        {product.platforms.length > 1
          ? "Kamu akan diarahkan ke platform pilihan untuk menyelesaikan pembelian."
          : `Kamu akan diarahkan ke ${product.platforms[0]?.name ?? "platform"} untuk menyelesaikan pembelian.`}
      </p>
    </div>
  );
}
