import Image from "next/image";
import Link from "next/link";
import type { CategoryTile } from "@/lib/products";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

function Tile({ tile, aspect }: { tile: CategoryTile; aspect: string }) {
  return (
    <Link
      href={`/kategori/${encodeURIComponent(tile.slug)}`}
      className={`group relative block ${aspect} overflow-hidden rounded-2xl bg-ink-900/5`}
    >
      <Image
        src={tile.imageUrl}
        alt={tile.name}
        fill
        sizes="(min-width: 1024px) 45vw, 90vw"
        className="object-cover transition duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-ink-950/5 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5">
        <h3 className="text-base font-bold text-white">{tile.name}</h3>
        <span className="mt-2 inline-flex items-center rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink-950 shadow-sm transition group-hover:bg-cream-100">
          Lihat Kategori
        </span>
      </div>
    </Link>
  );
}

export function CategoryCollage({
  title,
  subtitle,
  tiles,
}: {
  title: string;
  subtitle: string;
  tiles: CategoryTile[];
}) {
  if (tiles.length < 3) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <ScrollReveal>
        <div className="mx-auto max-w-lg text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">{title}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-ink-500">{subtitle}</p>
        </div>
      </ScrollReveal>

      <div className="mt-10 flex flex-col gap-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="lg:w-1/2">
            <Tile tile={tiles[0]} aspect="aspect-[4/5]" />
          </div>
          <div className="flex flex-1 flex-col gap-4">
            <Tile tile={tiles[1]} aspect="aspect-[16/9]" />
            <Tile tile={tiles[2]} aspect="aspect-[16/9]" />
          </div>
        </div>
        {tiles[3] && <Tile tile={tiles[3]} aspect="aspect-[21/9]" />}
      </div>
    </section>
  );
}
