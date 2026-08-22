import Image from "next/image";
import Link from "next/link";
import { Star, ArrowUpRight } from "lucide-react";
import type { ProductCardData } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { getCategoryTheme } from "@/lib/categoryThemes";
import { WishlistButton } from "@/components/catalog/WishlistButton";
import { AffiliateLink } from "@/components/catalog/AffiliateLink";

export function ProductCard({ product }: { product: ProductCardData }) {
  const theme = getCategoryTheme(product.category.themeKey);

  return (
    <div className="group flex flex-col overflow-hidden rounded-3xl bg-neutral-100 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink-900/10">
      <Link href={`/produk/${product.slug}`} className="relative block aspect-square overflow-hidden p-6 sm:p-8">
        <div className="relative h-full w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 45vw, 92vw"
            className="object-contain transition duration-500 group-hover:scale-105"
          />
        </div>

        {product.ratingAverage !== null && (
          <span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-ink-900 shadow-sm">
            <Star size={12} className="fill-accent-400 text-accent-400" />
            {product.ratingAverage.toFixed(1)}
          </span>
        )}

        <div className="absolute right-4 top-4">
          <WishlistButton productId={product.id} />
        </div>

        {product.badge && (
          <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-ink-900 shadow-sm">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 px-5 pb-5 sm:px-6 sm:pb-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: theme.accent }}>
          {product.category.name}
        </p>
        <Link href={`/produk/${product.slug}`}>
          <h3 className="line-clamp-1 text-base font-semibold leading-snug text-ink-900 transition group-hover:opacity-70">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-xl font-extrabold tracking-tight text-ink-900">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-ink-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>

        {product.platforms.length <= 1 ? (
          <div className="mt-3 flex items-center gap-2">
            <Link
              href={`/produk/${product.slug}`}
              className="flex-1 rounded-full border border-ink-900/15 py-2.5 text-center text-xs font-semibold text-ink-700 transition hover:border-ink-900/30 hover:bg-white"
            >
              Lihat Detail
            </Link>
            {product.platforms[0] && (
              <AffiliateLink
                href={product.platforms[0].affiliateUrl}
                productId={product.id}
                platformId={product.platforms[0].platformId}
                className="flex flex-1 items-center justify-center gap-1 rounded-full bg-ink-950 py-2.5 text-xs font-semibold text-white transition hover:opacity-85 active:scale-[0.98]"
              >
                Beli Sekarang <ArrowUpRight size={13} />
              </AffiliateLink>
            )}
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-2">
            <Link
              href={`/produk/${product.slug}`}
              className="rounded-full border border-ink-900/15 py-2.5 text-center text-xs font-semibold text-ink-700 transition hover:border-ink-900/30 hover:bg-white"
            >
              Lihat Detail
            </Link>
            <div className="flex flex-wrap gap-2">
              {product.platforms.map((p) => (
                <AffiliateLink
                  key={p.platformId}
                  href={p.affiliateUrl}
                  productId={product.id}
                  platformId={p.platformId}
                  className="flex flex-1 items-center justify-center gap-1 rounded-full bg-ink-950 py-2.5 text-xs font-semibold text-white transition hover:opacity-85 active:scale-[0.98]"
                >
                  {p.name} <ArrowUpRight size={13} />
                </AffiliateLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
