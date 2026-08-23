import Image from "next/image";
import type { StaffMemberData } from "@/lib/sarabContent";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

export function SarabTeam({ staff }: { staff: StaffMemberData[] }) {
  if (staff.length === 0) return null;

  return (
    <section className="bg-white px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading script="The Culinary Team" title="Kenali Tim" highlight="Kami" />

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
          {staff.map((member, i) => (
            <ScrollReveal key={member.id} delay={(i % 4) * 80}>
              <div className="group overflow-hidden rounded-2xl bg-cream-100">
                <div className="relative aspect-[4/5] w-full">
                  <Image
                    src={member.imageUrl}
                    alt={member.name}
                    fill
                    sizes="(min-width: 640px) 22vw, 45vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 text-center">
                  <div className="text-sm font-bold text-ink-950">{member.name}</div>
                  <div className="text-xs text-brand-600">{member.role}</div>
                  {member.experienceYears !== null && (
                    <div className="mt-0.5 text-[11px] text-ink-400">{member.experienceYears} tahun pengalaman</div>
                  )}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
