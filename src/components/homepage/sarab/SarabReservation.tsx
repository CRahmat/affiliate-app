"use client";

import { useActionState } from "react";
import { CalendarCheck, CheckCircle2, Clock, MapPin, Phone, Users } from "lucide-react";
import { createReservationRequestAction, type ReservationFormState } from "@/app/sarab-actions";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

const INFO_ITEMS = [
  { icon: Clock, label: "Jam Buka", value: "Rabu - Minggu, 09.00 - 23.00" },
  { icon: Phone, label: "Telepon", value: "Hubungi untuk konfirmasi" },
  { icon: Users, label: "Grup Besar", value: "Menu khusus untuk 10+ tamu" },
  { icon: MapPin, label: "Lokasi", value: "Lihat detail di bagian kontak" },
];

const initialState: ReservationFormState = {};

export function SarabReservation() {
  const [state, formAction, isPending] = useActionState(createReservationRequestAction, initialState);

  return (
    <section id="reservation" className="bg-cream-100 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading
          script="Book a Table"
          title="Buat"
          highlight="Reservasi"
          subtitle="Amankan mejamu untuk pengalaman makan yang berkesan. Disarankan reservasi 24 jam sebelumnya untuk akhir pekan."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_2fr]">
          <ScrollReveal className="rounded-2xl bg-ink-950 p-7">
            <h4 className="text-lg font-bold text-white">Info Kontak</h4>
            <p className="mt-1.5 text-xs text-white/55">Kami siap bantu rencanakan momen makanmu.</p>
            <div className="mt-6 flex flex-col gap-4">
              {INFO_ITEMS.map((item) => (
                <div key={item.label} className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600/20 text-brand-500">
                    <item.icon size={17} />
                  </span>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-white/50">
                      {item.label}
                    </div>
                    <div className="text-sm text-white">{item.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>

          <ScrollReveal delay={80} className="rounded-2xl bg-white p-7 shadow-sm">
            {state.success ? (
              <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                <CheckCircle2 size={40} className="text-brand-600" />
                <p className="text-sm font-semibold text-ink-900">
                  Reservasi diterima! Kami akan menghubungimu untuk konfirmasi.
                </p>
              </div>
            ) : (
              <form action={formAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {state.error && (
                  <p className="sm:col-span-2 rounded-lg bg-brand-50 px-4 py-2.5 text-sm text-brand-700">
                    {state.error}
                  </p>
                )}
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Nama Lengkap *
                  <input name="name" required className="rounded-xl border border-ink-900/10 px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="Nama kamu" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Nomor Telepon *
                  <input name="phone" required className="rounded-xl border border-ink-900/10 px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="08xxxxxxxxxx" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Alamat Email *
                  <input type="email" name="email" required className="rounded-xl border border-ink-900/10 px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="kamu@email.com" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Jumlah Tamu *
                  <select name="guests" required className="rounded-xl border border-ink-900/10 px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500">
                    <option value="1 orang">1 orang</option>
                    <option value="2 orang">2 orang</option>
                    <option value="3-4 orang">3-4 orang</option>
                    <option value="5-6 orang">5-6 orang</option>
                    <option value="7-10 orang">7-10 orang</option>
                    <option value="10+ orang">10+ orang</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Tanggal *
                  <input type="date" name="date" required className="rounded-xl border border-ink-900/10 px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Waktu *
                  <input type="time" name="time" required className="rounded-xl border border-ink-900/10 px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700 sm:col-span-2">
                  Permintaan Khusus
                  <textarea name="note" rows={3} className="rounded-xl border border-ink-900/10 px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="Alergi, kebutuhan khusus, acara spesial..." />
                </label>
                <button
                  type="submit"
                  disabled={isPending}
                  className="sm:col-span-2 mt-1 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 py-3.5 text-sm font-bold text-white shadow-md transition hover:opacity-90 disabled:opacity-60"
                >
                  <CalendarCheck size={16} /> {isPending ? "Mengirim..." : "Konfirmasi Reservasi"}
                </button>
              </form>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
