import Image from "next/image";
import type { MenuCategoryTile } from "@/lib/sarabContent";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function SarabCategoryStrip({ categories }: { categories: MenuCategoryTile[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="bg-white px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading
          script="What We Offer"
          title="Jelajahi Berdasarkan"
          highlight="Kategori"
          subtitle="Dari yang gurih sampai yang manis — temukan favoritmu di menu kami."
        />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((cat, i) => (
            <ScrollReveal key={cat.slug} delay={(i % 6) * 60}>
              <a
                href="#menu"
                className="group flex flex-col items-center gap-2.5 rounded-2xl bg-cream-100 p-4 text-center transition duration-300 hover:-translate-y-1 hover:bg-brand-50"
              >
                <div className="relative h-16 w-16 overflow-hidden rounded-full bg-white shadow-sm">
                  {cat.imageUrl && (
                    <Image src={cat.imageUrl} alt={cat.name} fill sizes="64px" className="object-cover" />
                  )}
                </div>
                <div className="text-sm font-bold text-ink-950">{cat.name}</div>
                <div className="text-[11px] text-ink-500">{cat.count} menu</div>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
