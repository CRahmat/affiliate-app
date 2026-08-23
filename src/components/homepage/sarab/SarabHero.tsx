import Image from "next/image";
import Link from "next/link";
import { Clock, Flame, Star, UtensilsCrossed } from "lucide-react";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function SarabHero({
  eyebrow,
  heading,
  highlight,
  description,
  imageUrl,
  stats,
  ctaHref = "/produk",
  ctaLabel = "Lihat Menu",
}: {
  eyebrow: string;
  heading: string;
  highlight: string;
  description: string;
  imageUrl: string | null;
  stats: { value: string; label: string }[];
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-cream-100 px-4 py-16 sm:px-6 sm:py-20">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-100 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-accent-100 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <div>
          <ScrollReveal>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-ink-900 shadow-md">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-accent-500 text-white">
                <Star size={11} />
              </span>
              {eyebrow}
            </span>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <h1 className="font-display mt-5 max-w-lg text-4xl font-black leading-[1.1] text-ink-950 sm:text-5xl">
              {heading} <span className="text-brand-600">{highlight}</span>
            </h1>
          </ScrollReveal>

          <ScrollReveal delay={160}>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-500">{description}</p>
          </ScrollReveal>

          <ScrollReveal delay={240}>
            <Link
              href={ctaHref}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/30 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.97]"
            >
              <UtensilsCrossed size={16} /> {ctaLabel}
            </Link>
          </ScrollReveal>

          {stats.length > 0 && (
            <ScrollReveal delay={320}>
              <div className="mt-9 flex flex-wrap gap-6 border-t border-ink-900/10 pt-6">
                {stats.map((s) => (
                  <div key={s.label}>
                    <div className="font-display text-2xl font-black text-ink-950">{s.value}</div>
                    <div className="text-xs text-ink-500">{s.label}</div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          )}
        </div>

        <ScrollReveal delay={120} className="relative mx-auto aspect-square w-full max-w-md">
          <div className="absolute inset-6 rounded-full bg-gradient-to-br from-brand-100 to-accent-100" />
          {imageUrl && (
            <div className="absolute inset-10 overflow-hidden rounded-full shadow-2xl">
              <Image src={imageUrl} alt="" fill sizes="400px" className="object-cover" />
            </div>
          )}

          <div className="absolute -left-2 top-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 shadow-xl sm:-left-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-brand-600">
              <Flame size={15} />
            </span>
            <div>
              <div className="text-xs font-bold text-ink-950">Promo Hangat</div>
              <div className="text-[11px] text-ink-500">Diskon hari ini</div>
            </div>
          </div>

          <div className="absolute right-0 top-1/3 flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 shadow-xl sm:-right-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-100 text-accent-600">
              <Star size={15} />
            </span>
            <div>
              <div className="text-xs font-bold text-ink-950">4.9/5</div>
              <div className="text-[11px] text-ink-500">2rb+ ulasan</div>
            </div>
          </div>

          <div className="absolute -bottom-2 left-6 flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 shadow-xl sm:left-10">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
              <Clock size={15} />
            </span>
            <div>
              <div className="text-xs font-bold text-ink-950">20 Menit</div>
              <div className="text-[11px] text-ink-500">Pengantaran cepat</div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
