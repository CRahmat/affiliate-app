import Image from "next/image";
import Link from "next/link";
import type { CategoryTile } from "@/lib/products";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function CategoryTiles({ tiles }: { tiles: CategoryTile[] }) {
  if (tiles.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {tiles.map((tile, index) => (
          <ScrollReveal key={tile.slug} delay={index * 80}>
            <Link
              href={`/kategori/${encodeURIComponent(tile.slug)}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-ink-900/5"
            >
              <Image
                src={tile.imageUrl}
                alt={tile.name}
                fill
                sizes="(min-width: 640px) 33vw, 90vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3 className="text-lg font-bold text-white">{tile.name}</h3>
                <span className="mt-2 inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-950 shadow-sm transition group-hover:bg-cream-100">
                  Lihat Kategori
                </span>
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
