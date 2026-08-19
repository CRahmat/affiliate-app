import Image from "next/image";
import type { ProductCardData } from "@/lib/products";
import { discountPercent, formatPrice, platformLabel } from "@/lib/format";

export function ProductCard({ product }: { product: ProductCardData }) {
  const discount = discountPercent(product.price, product.compareAtPrice);

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-cream-50 shadow-sm ring-1 ring-ink-900/5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink-900/10">
      <div className="relative aspect-square overflow-hidden bg-ink-900/5">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
          {product.badge && (
            <span className="rounded-full bg-ink-900/90 px-2.5 py-1 text-[11px] font-semibold text-white">
              {product.badge}
            </span>
          )}
          {discount && (
            <span className="rounded-full bg-accent-500 px-2.5 py-1 text-[11px] font-bold text-ink-950">
              -{discount}%
            </span>
          )}
        </div>
        <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold text-ink-700">
          {platformLabel(product.platform)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-500">
          {product.category}
        </p>
        <h3 className="line-clamp-2 min-h-[2.4rem] text-sm font-semibold leading-snug text-ink-900">
          {product.name}
        </h3>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-base font-bold text-ink-900">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-ink-500 line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="mt-1.5 inline-flex items-center justify-center rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Lihat Produk
        </a>
      </div>
    </div>
  );
}
