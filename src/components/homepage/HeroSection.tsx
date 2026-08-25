import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Gem, Heart, Star } from "lucide-react";
import type { ProductCardData } from "@/lib/products";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SearchToggle } from "@/components/catalog/SearchToggle";

const NAV_ITEMS = [
  { href: "/produk", label: "Semua Produk", shortLabel: "Produk" },
  { href: "/halaman", label: "Merek", shortLabel: "Merek" },
];

export function HeroSection({
  siteName,
  heading,
  description,
  ctaHref = "/halaman",
  ctaLabel = "Jelajahi Koleksi",
  spotlight,
}: {
  siteName: string;
  heading: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
  spotlight: ProductCardData | null;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="relative grid grid-cols-1 overflow-hidden rounded-2xl bg-brand-50 lg:grid-cols-[0.75fr_1fr]">
        {/* Header menyatu dengan hero — mengambang di atas panel, bukan bar terpisah */}
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-6 py-5 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink-950 text-accent-400">
              <Gem size={13} />
            </span>
            <span className="text-sm font-bold tracking-wide text-ink-950">{siteName}</span>
          </Link>

          <nav className="flex items-center gap-0.5 rounded-full bg-white/90 py-1.5 pl-3 pr-1.5 text-xs font-medium text-ink-700 shadow-sm backdrop-blur">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-2.5 py-1 transition hover:bg-ink-900/5 hover:text-ink-950"
              >
                <span className="sm:hidden">{item.shortLabel}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            ))}
            <span className="mx-1 h-4 w-px shrink-0 bg-ink-900/10" aria-hidden />
            <SearchToggle />
          </nav>
        </div>

        <div className="flex flex-col justify-center px-8 pb-14 pt-24 sm:px-10 sm:pb-16 sm:pt-28">
          <ScrollReveal>
            <h1 className="max-w-sm text-4xl font-bold uppercase leading-[1.15] tracking-tight text-ink-950 sm:text-[2.6rem]">
              {heading}
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={160}>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-500">{description}</p>
          </ScrollReveal>

          <ScrollReveal delay={240}>
            <Link
              href={ctaHref}
              className="mt-8 inline-flex w-fit items-center rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition duration-300 hover:bg-brand-700 active:scale-[0.97]"
            >
              {ctaLabel}
            </Link>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={120} className="relative min-h-[320px] sm:min-h-[440px]">
          {spotlight ? (
            <>
              <Image
                src={spotlight.imageUrl}
                alt={spotlight.name}
                fill
                sizes="(min-width: 1024px) 55vw, 100vw"
                priority
                className="object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/30 via-transparent to-transparent" />

              <Link
                href={`/produk/${spotlight.slug}`}
                className="group absolute bottom-6 left-6 flex w-64 items-start gap-3 rounded-xl bg-white/95 p-3 shadow-xl backdrop-blur transition hover:-translate-y-1"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream-100">
                  <Image src={spotlight.imageUrl} alt="" fill sizes="48px" className="object-contain p-1" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink-950">{spotlight.name}</p>
                  {spotlight.ratingAverage !== null && (
                    <span className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-ink-700">
                      <Star size={11} className="fill-accent-400 text-accent-400" />
                      {spotlight.ratingAverage.toFixed(1)}
                    </span>
                  )}
                  <span className="mt-1 flex items-center gap-1 text-xs font-bold text-ink-950">
                    Shop Now <ArrowUpRight size={11} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </div>

                <span className="absolute -top-2.5 -right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink-700 shadow-sm">
                  <Heart size={12} />
                </span>
              </Link>
            </>
          ) : (
            <div className="flex h-full items-center justify-center bg-brand-100 text-sm text-brand-600">
              Belum ada produk
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}
