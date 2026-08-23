import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, LayoutGrid } from "lucide-react";
import { pickCategoryTheme, type CategoryTheme } from "@/lib/categoryThemes";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { HomeSectionHeading } from "@/components/homepage/HomeSectionHeading";

type BrandTile = {
  name: string;
  slug: string;
  logoUrl: string | null;
  themeKey: string;
  productCount: number;
};

export function BrandStripSection({
  title = "Merek Pilihan",
  eyebrow = "Direktori",
  brands,
  totalCount,
  themeMap,
}: {
  title?: string;
  eyebrow?: string;
  brands: BrandTile[];
  totalCount: number;
  themeMap: Map<string, CategoryTheme>;
}) {
  if (brands.length === 0) return null;

  const remaining = totalCount - brands.length;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <HomeSectionHeading
        eyebrow={eyebrow}
        title={title}
        subtitle="Jelajahi landing page dan produk dari tiap merek."
        action={
          <Link
            href="/merk"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-900 underline decoration-ink-900/30 underline-offset-4 transition hover:decoration-ink-900"
          >
            Lihat Semua Merek <ArrowUpRight size={14} />
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {brands.map((brand, index) => {
          const theme = pickCategoryTheme(themeMap, brand.themeKey);
          return (
            <ScrollReveal key={brand.slug} delay={(index % 8) * 60}>
              <Link
                href={`/merk/${encodeURIComponent(brand.slug)}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-ink-900/10"
                style={{ backgroundColor: theme.band }}
              >
                <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden p-5">
                  {brand.logoUrl ? (
                    <div className="relative h-full w-full">
                      <Image
                        src={brand.logoUrl}
                        alt={brand.name}
                        fill
                        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
                        className="object-contain transition duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-black"
                      style={{ backgroundColor: theme.accent, color: "#fff" }}
                    >
                      {brand.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div className="px-4 pb-4">
                  <h3 className="truncate text-sm font-bold" style={{ color: theme.bandText }}>
                    {brand.name}
                  </h3>
                  <p className="text-xs" style={{ color: theme.bandText, opacity: 0.65 }}>
                    {brand.productCount} produk
                  </p>
                </div>
              </Link>
            </ScrollReveal>
          );
        })}

        {remaining > 0 && (
          <ScrollReveal delay={(brands.length % 8) * 60}>
            <Link
              href="/merk"
              className="group flex h-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-ink-900/15 bg-cream-50 p-5 text-center transition duration-300 hover:-translate-y-1 hover:border-ink-900/30 hover:bg-white"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-950 text-white transition group-hover:scale-110">
                <LayoutGrid size={18} />
              </span>
              <span className="text-sm font-semibold text-ink-900">+{remaining} Merek Lainnya</span>
            </Link>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
