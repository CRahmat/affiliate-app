import Link from "next/link";
import { Mail, MapPin, Phone, TruckIcon } from "lucide-react";
import type { BusinessHourRow } from "@/lib/sarabContent";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

export function SarabHours({
  hours,
  contactAddress,
  contactWhatsapp,
  contactEmail,
}: {
  hours: BusinessHourRow[];
  contactAddress?: string | null;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
}) {
  if (hours.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-ink-950 px-4 py-16 sm:px-6">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand-700/25 via-transparent to-transparent" />

      <div className="relative mx-auto max-w-7xl">
        <SarabSectionHeading script="Opening Hours" title="Kami Buka" highlight="Untukmu" light />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_auto_1fr] lg:items-start">
          <ScrollReveal className="rounded-2xl bg-white/5 p-6">
            {hours.map((row) => (
              <div key={row.day} className="flex items-center justify-between border-b border-white/10 py-3 text-sm last:border-0">
                <span className="text-white/80">{row.day}</span>
                <span className={row.closed ? "font-semibold text-brand-500" : "font-semibold text-white"}>
                  {row.closed ? "Tutup" : `${row.open} - ${row.close}`}
                </span>
              </div>
            ))}
          </ScrollReveal>

          <ScrollReveal delay={80} className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-700 p-6 text-center text-white">
            <TruckIcon size={28} className="text-white/80" />
            <h4 className="font-display text-lg font-bold">Pesan Online</h4>
            <p className="text-xs text-white/75">Makanan hangat sampai dalam 25 menit</p>
            <Link href="/produk" className="mt-1 rounded-full bg-white px-5 py-2 text-xs font-bold text-brand-700">
              Pesan Sekarang
            </Link>
          </ScrollReveal>

          <ScrollReveal delay={160} className="rounded-2xl bg-white/5 p-6">
            <h5 className="mb-4 flex items-center gap-2 text-sm font-bold text-white">
              <MapPin size={15} className="text-brand-500" /> Temukan Kami
            </h5>
            <div className="flex flex-col gap-3 text-sm">
              {contactAddress && (
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="flex items-center gap-2 text-white/70"><MapPin size={13} className="text-brand-500" /> Alamat</span>
                  <span className="text-right text-xs text-white">{contactAddress}</span>
                </div>
              )}
              {contactWhatsapp && (
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="flex items-center gap-2 text-white/70"><Phone size={13} className="text-brand-500" /> Telepon</span>
                  <span className="text-xs text-white">{contactWhatsapp}</span>
                </div>
              )}
              {contactEmail && (
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-white/70"><Mail size={13} className="text-brand-500" /> Email</span>
                  <span className="text-xs text-white">{contactEmail}</span>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
