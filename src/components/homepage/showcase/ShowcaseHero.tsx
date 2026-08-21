import Link from "next/link";
import { HeroImageSlider } from "@/components/homepage/showcase/HeroImageSlider";

export function ShowcaseHero({
  tagline,
  siteName,
  heroDescription,
  heroImages,
}: {
  tagline: string;
  siteName: string;
  heroDescription: string;
  heroImages: string[];
}) {
  return (
    <section className="relative overflow-hidden bg-ink-950 text-white">
      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cream-100/60">{tagline}</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">{siteName}</h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-cream-100/70 sm:text-base">
            {heroDescription}
          </p>
          <Link
            href="/"
            className="mt-7 inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink-950 shadow-sm transition hover:bg-cream-100"
          >
            Belanja Sekarang
          </Link>
        </div>

        <HeroImageSlider images={heroImages} alt={siteName} />
      </div>
    </section>
  );
}
