import Image from "next/image";
import Link from "next/link";
import { HomeSectionHeading } from "@/components/homepage/HomeSectionHeading";

export function GallerySection({
  title = "Galeri Produk",
  eyebrow = "Inspirasi",
  items,
}: {
  title?: string;
  eyebrow?: string;
  items: { slug: string; name: string; imageUrl: string }[];
}) {
  if (items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <HomeSectionHeading eyebrow={eyebrow} title={title} align="center" />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {items.map((item) => (
          <Link
            key={item.slug}
            href={`/produk/${item.slug}`}
            className="group relative block aspect-square overflow-hidden rounded-2xl bg-cream-50"
          >
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              sizes="(min-width: 640px) 22vw, 45vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/50 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </section>
  );
}
