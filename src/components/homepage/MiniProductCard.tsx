import Image from "next/image";
import Link from "next/link";
import type { ProductCardData } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { WishlistButton } from "@/components/catalog/WishlistButton";

export function MiniProductCard({ product }: { product: ProductCardData }) {
  const panelBg = product.dominantColor
    ? `color-mix(in srgb, ${product.dominantColor} 8%, var(--color-cream-50))`
    : "var(--color-cream-50)";

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-ink-900/10"
      style={{ backgroundColor: panelBg }}
    >
      <div className="relative aspect-square overflow-hidden p-6">
        <div className="relative h-full w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 24vw, (min-width: 640px) 40vw, 90vw"
            className="object-contain transition duration-500 group-hover:scale-105"
          />
        </div>

        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-ink-950 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {product.badge}
          </span>
        )}

        <div className="absolute right-3 top-3">
          <WishlistButton productId={product.id} />
        </div>
      </div>

      <div className="px-4 pb-4">
        <h3 className="truncate text-sm font-bold text-ink-950">{product.name}</h3>
        <p className="mt-1 text-sm font-semibold text-brand-600">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
