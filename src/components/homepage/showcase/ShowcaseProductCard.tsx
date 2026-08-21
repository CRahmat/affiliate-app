import Image from "next/image";
import Link from "next/link";
import { Star, ArrowUpRight } from "lucide-react";
import type { ShowcaseCardData } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { AffiliateLink } from "@/components/catalog/AffiliateLink";

export function ShowcaseProductCard({ product }: { product: ShowcaseCardData }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-900/8 bg-white transition hover:shadow-lg hover:shadow-ink-900/10">
      <Link href={`/produk/${product.slug}`} className="relative block aspect-square bg-neutral-100 p-6">
        <div className="relative h-full w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
            className="object-contain"
          />
        </div>
        {product.ratingAverage !== null && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink-900 shadow-sm">
            <Star size={11} className="fill-accent-400 text-accent-400" />
            {product.ratingAverage.toFixed(1)}
          </span>
        )}
        {product.badge && (
          <span className="absolute right-3 top-3 rounded-full bg-ink-950 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-extrabold tracking-tight text-ink-900">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-ink-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
        <Link href={`/produk/${product.slug}`}>
          <h3 className="line-clamp-1 text-sm font-semibold text-ink-900 transition hover:opacity-70">
            {product.name}
          </h3>
        </Link>
        {product.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-ink-500">{product.description}</p>
        )}

        <div className="mt-3 flex items-center gap-2">
          <Link
            href={`/produk/${product.slug}`}
            className="flex-1 rounded-full border border-ink-900/15 py-2.5 text-center text-xs font-semibold text-ink-700 transition hover:border-ink-900/30 hover:bg-neutral-50"
          >
            Lihat Detail
          </Link>
          <AffiliateLink
            href={product.affiliateUrl}
            productId={product.id}
            className="flex flex-1 items-center justify-center gap-1 rounded-full bg-ink-950 py-2.5 text-xs font-semibold text-white transition hover:opacity-85 active:scale-[0.98]"
          >
            Beli Sekarang <ArrowUpRight size={13} />
          </AffiliateLink>
        </div>
      </div>
    </div>
  );
}
