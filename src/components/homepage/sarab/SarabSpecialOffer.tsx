"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import type { DealProductData } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

function useCountdown(durationSeconds: number) {
  const [remaining, setRemaining] = useState({ h: "00", m: "00", s: "00" });

  useEffect(() => {
    const target = Date.now() + durationSeconds * 1000;

    function tick() {
      const diff = Math.max(0, target - Date.now());
      const h = Math.floor(diff / 3_600_000);
      const m = Math.floor((diff % 3_600_000) / 60_000);
      const s = Math.floor((diff % 60_000) / 1000);
      setRemaining({
        h: String(h).padStart(2, "0"),
        m: String(m).padStart(2, "0"),
        s: String(s).padStart(2, "0"),
      });
    }

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [durationSeconds]);

  return remaining;
}

export function SarabSpecialOffer({ deal, durationSeconds }: { deal: DealProductData; durationSeconds: number }) {
  const { h, m, s } = useCountdown(durationSeconds);

  return (
    <section className="relative overflow-hidden bg-ink-950 px-4 py-16 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-700/30 via-transparent to-transparent" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <ScrollReveal>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-1.5 text-xs font-bold text-white">
            <Zap size={13} /> Penawaran Terbatas
          </span>
          <h2 className="font-display mt-5 text-3xl font-black leading-tight text-white sm:text-4xl">
            Dapatkan Diskon {deal.discountPercent}%
            <br />
            Untuk <span className="text-brand-500">{deal.name}</span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/60">
            Jangan lewatkan promo spesial akhir pekan — nikmati harga terbaik sebelum waktu habis.
          </p>

          <div className="mt-7 flex gap-3">
            {[
              { label: "Jam", value: h },
              { label: "Menit", value: m },
              { label: "Detik", value: s },
            ].map((t) => (
              <div key={t.label} className="rounded-xl bg-white/10 px-5 py-3 text-center backdrop-blur">
                <div className="font-display text-2xl font-black text-white">{t.value}</div>
                <div className="text-[10px] uppercase tracking-wide text-white/50">{t.label}</div>
              </div>
            ))}
          </div>

          <Link
            href={`/produk/${deal.slug}`}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5"
          >
            Ambil Promo Ini
          </Link>
        </ScrollReveal>

        <ScrollReveal delay={120} className="relative mx-auto aspect-square w-full max-w-sm">
          <div className="absolute inset-0 rounded-full bg-brand-600/20 blur-2xl" />
          <span className="absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-accent-500 px-4 py-2 text-sm font-bold text-ink-950 shadow-lg">
            <span className="line-through opacity-60">{formatPrice(deal.compareAtPrice ?? deal.price)}</span>{" "}
            {formatPrice(deal.price)}
          </span>
          <div className="relative h-full w-full overflow-hidden rounded-full">
            <Image src={deal.imageUrl} alt={deal.name} fill sizes="380px" className="object-cover" />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
