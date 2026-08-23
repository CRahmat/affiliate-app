import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Maximize2, Star } from "lucide-react";
import type { DealProductData } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { WishlistButton } from "@/components/catalog/WishlistButton";

export function DealCard({ product }: { product: DealProductData }) {
  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex overflow-hidden rounded-2xl bg-cream-50 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-ink-900/10"
    >
      <div className="relative w-2/5 shrink-0 overflow-hidden p-4 sm:p-6">
        <span className="absolute left-3 top-3 z-10 rounded-full bg-ink-950 px-2.5 py-1 text-[10px] font-bold text-white">
          {product.discountPercent}% OFF
        </span>

        <div className="absolute right-3 top-3 z-10 flex flex-col gap-1.5">
          <WishlistButton productId={product.id} />
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink-700 shadow-sm"
            aria-hidden
          >
            <Maximize2 size={13} />
          </span>
        </div>

        <div className="relative h-full w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 18vw, 40vw"
            className="object-contain transition duration-500 group-hover:scale-105"
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-1.5 px-4 py-5 sm:px-2 sm:pr-6">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-600">
          {product.category.name}
        </p>
        <h3 className="text-base font-bold leading-snug text-ink-950">{product.name}</h3>

        {product.ratingAverage !== null && (
          <span className="flex items-center gap-1 text-xs font-semibold text-ink-700">
            <Star size={12} className="fill-accent-400 text-accent-400" />
            {product.ratingAverage.toFixed(1)}
          </span>
        )}

        {product.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-ink-500">{product.description}</p>
        )}

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-extrabold tracking-tight text-ink-950">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-ink-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>

        <span className="mt-1 inline-flex w-fit items-center gap-1 text-xs font-bold text-ink-950 transition group-hover:gap-1.5">
          Shop Now <ArrowUpRight size={13} />
        </span>
      </div>
    </Link>
  );
}
