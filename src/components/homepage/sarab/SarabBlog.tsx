import Image from "next/image";
import { ArrowRight, User } from "lucide-react";
import type { ArticleData } from "@/lib/sarabContent";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function SarabBlog({ articles }: { articles: ArticleData[] }) {
  if (articles.length === 0) return null;

  return (
    <section className="bg-white px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading script="News & Updates" title="Blog" highlight="Terbaru" />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article, i) => (
            <ScrollReveal key={article.id} delay={(i % 3) * 80}>
              <div className="group overflow-hidden rounded-2xl bg-cream-100 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={article.coverImageUrl}
                    alt={article.title}
                    fill
                    sizes="(min-width: 1024px) 30vw, 90vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-3 top-3 flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-white text-center leading-none shadow-md">
                    <span className="text-sm font-black text-brand-600">{article.publishedAt.getDate()}</span>
                    <span className="text-[9px] font-semibold uppercase text-ink-500">
                      {MONTHS[article.publishedAt.getMonth()]}
                    </span>
                  </div>
                </div>
                <div className="p-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600">{article.tag}</span>
                  <h3 className="font-display mt-1.5 text-base font-bold leading-snug text-ink-950">
                    {article.title}
                  </h3>
                  <div className="mt-3 flex items-center justify-between text-xs text-ink-400">
                    <span className="flex items-center gap-1.5">
                      <User size={12} /> {article.author}
                    </span>
                    <span className="flex items-center gap-1 font-semibold text-brand-600">
                      Baca <ArrowRight size={12} />
                    </span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
