import type { MilestoneData } from "@/lib/sarabContent";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

export function SarabHistory({ milestones }: { milestones: MilestoneData[] }) {
  if (milestones.length === 0) return null;

  return (
    <section className="bg-cream-100 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <SarabSectionHeading
          script="Our Journey"
          title="Sejarah"
          highlight="Kami"
          subtitle="Dari langkah kecil hingga jadi favorit banyak orang — setiap babak ditulis dengan sepenuh hati."
        />

        <div className="relative">
          <div className="absolute left-4 top-0 h-full w-0.5 bg-brand-100 sm:left-1/2" aria-hidden />

          <div className="flex flex-col gap-8">
            {milestones.map((m, i) => (
              <ScrollReveal key={m.id} delay={i * 80} className="relative flex gap-6 sm:gap-0">
                <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white sm:absolute sm:left-1/2 sm:-translate-x-1/2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white" />
                </div>

                <div
                  className={`flex-1 rounded-2xl bg-white p-5 shadow-sm sm:w-[calc(50%-2rem)] ${
                    i % 2 === 0 ? "sm:mr-auto sm:text-right" : "sm:ml-auto"
                  }`}
                >
                  <div className="font-display text-lg font-black text-brand-600">{m.year}</div>
                  <h5 className="mt-1 text-sm font-bold text-ink-950">{m.title}</h5>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{m.description}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
