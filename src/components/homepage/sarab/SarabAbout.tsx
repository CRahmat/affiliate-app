import Image from "next/image";
import Link from "next/link";
import { Award, BookOpen, Leaf, Truck } from "lucide-react";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

const FEATURES = [
  { icon: Leaf, title: "Bahan 100% Segar", desc: "Dipilih setiap hari langsung dari pemasok terpercaya.", color: "text-brand-600 bg-brand-50" },
  { icon: Award, title: "Resep Juara", desc: "Resep andalan yang jadi favorit pelanggan setiap hari.", color: "text-accent-600 bg-accent-100" },
  { icon: Truck, title: "Pengantaran Cepat", desc: "Pesan online dan makanan hangat tiba dalam hitungan menit.", color: "text-brand-600 bg-brand-50" },
];

export function SarabAbout({
  imageUrl,
  secondaryImageUrl,
  description,
  yearsLabel,
}: {
  imageUrl: string | null;
  secondaryImageUrl: string | null;
  description: string;
  yearsLabel: string;
}) {
  return (
    <section className="bg-cream-100 px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <ScrollReveal className="relative">
          {imageUrl && (
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl shadow-xl">
              <Image src={imageUrl} alt="" fill sizes="(min-width: 1024px) 45vw, 90vw" className="object-cover" />
            </div>
          )}
          {secondaryImageUrl && (
            <div className="absolute -bottom-6 -right-4 h-28 w-28 overflow-hidden rounded-2xl border-4 border-white shadow-xl sm:-right-8 sm:h-36 sm:w-36">
              <Image src={secondaryImageUrl} alt="" fill sizes="144px" className="object-cover" />
            </div>
          )}
          <div className="absolute -left-4 -top-4 rounded-2xl bg-ink-950 px-5 py-4 text-white shadow-xl sm:-left-6">
            <div className="font-display text-2xl font-black text-brand-400">{yearsLabel}</div>
            <div className="text-[11px] leading-tight text-white/70">
              Tahun
              <br />
              Pengalaman
            </div>
          </div>
        </ScrollReveal>

        <div>
          <ScrollReveal>
            <span className="font-script block text-2xl text-brand-600">Our Story</span>
          </ScrollReveal>
          <ScrollReveal delay={80}>
            <h2 className="font-display mt-1 text-3xl font-black leading-tight text-ink-950 sm:text-4xl">
              Kami Mengundangmu Mengenal <span className="text-brand-600">Cerita Kami</span>
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={120}>
            <div className="mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-brand-600 to-accent-500" />
          </ScrollReveal>
          <ScrollReveal delay={160}>
            <p className="mt-5 text-sm leading-relaxed text-ink-500">{description}</p>
          </ScrollReveal>

          <div className="mt-6 flex flex-col gap-4">
            {FEATURES.map((f, i) => (
              <ScrollReveal key={f.title} delay={200 + i * 60} className="flex items-start gap-4">
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${f.color}`}>
                  <f.icon size={18} />
                </span>
                <div>
                  <h6 className="text-sm font-bold text-ink-950">{f.title}</h6>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{f.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal delay={380}>
            <Link
              href="/produk"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5"
            >
              <BookOpen size={15} /> Lihat Menu Lengkap
            </Link>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
