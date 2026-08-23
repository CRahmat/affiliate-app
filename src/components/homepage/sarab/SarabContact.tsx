"use client";

import { useActionState } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { createContactMessageAction, type ContactFormState } from "@/app/sarab-actions";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";
import { SarabSectionHeading } from "@/components/homepage/sarab/SarabSectionHeading";

const initialState: ContactFormState = {};

export function SarabContact({
  contactAddress,
  contactWhatsapp,
  contactEmail,
}: {
  contactAddress?: string | null;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
}) {
  const [state, formAction, isPending] = useActionState(createContactMessageAction, initialState);

  return (
    <section id="contact-section" className="bg-white px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <SarabSectionHeading
          script="Get In Touch"
          title="Hubungi"
          highlight="Kami"
          subtitle="Ada pertanyaan, masukan, atau mau rencanakan acara spesial? Kami senang mendengarnya."
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_2fr]">
          <ScrollReveal className="rounded-2xl bg-ink-950 p-7">
            <h4 className="text-lg font-bold text-white">Mari Ngobrol</h4>
            <p className="mt-1.5 text-xs text-white/55">Biasanya kami balas dalam 2 jam di jam kerja.</p>

            <div className="mt-6 flex flex-col gap-4">
              {contactAddress && (
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600/20 text-brand-500">
                    <MapPin size={16} />
                  </span>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-white/50">Alamat</div>
                    <div className="text-sm text-white">{contactAddress}</div>
                  </div>
                </div>
              )}
              {contactWhatsapp && (
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600/20 text-brand-500">
                    <Phone size={16} />
                  </span>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-white/50">Telepon</div>
                    <div className="text-sm text-white">{contactWhatsapp}</div>
                  </div>
                </div>
              )}
              {contactEmail && (
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600/20 text-brand-500">
                    <Mail size={16} />
                  </span>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-white/50">Email</div>
                    <div className="text-sm text-white">{contactEmail}</div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600/20 text-brand-500">
                  <Clock size={16} />
                </span>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wide text-white/50">Jam Kerja</div>
                  <div className="text-sm text-white">Rabu - Minggu: 09.00 - 23.00</div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={80} className="rounded-2xl bg-cream-100 p-7">
            {state.success ? (
              <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                <CheckCircle2 size={40} className="text-brand-600" />
                <p className="text-sm font-semibold text-ink-900">Pesan terkirim! Kami akan membalas dalam 2 jam.</p>
              </div>
            ) : (
              <form action={formAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {state.error && (
                  <p className="sm:col-span-2 rounded-lg bg-brand-50 px-4 py-2.5 text-sm text-brand-700">
                    {state.error}
                  </p>
                )}
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Nama Kamu *
                  <input name="name" required className="rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="Nama kamu" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Alamat Email *
                  <input type="email" name="email" required className="rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="kamu@email.com" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Nomor Telepon
                  <input name="phone" className="rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="08xxxxxxxxxx" />
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700">
                  Subjek *
                  <select name="subject" required className="rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500">
                    <option value="Pertanyaan Umum">Pertanyaan Umum</option>
                    <option value="Katering & Acara">Katering &amp; Acara</option>
                    <option value="Masukan">Masukan</option>
                    <option value="Kerja Sama">Kerja Sama</option>
                    <option value="Media & Pers">Media &amp; Pers</option>
                  </select>
                </label>
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-ink-700 sm:col-span-2">
                  Pesan *
                  <textarea name="message" required rows={5} className="rounded-xl border border-ink-900/10 bg-white px-4 py-2.5 text-sm text-ink-900 outline-none focus:border-brand-500" placeholder="Tulis pesanmu di sini..." />
                </label>
                <button
                  type="submit"
                  disabled={isPending}
                  className="sm:col-span-2 mt-1 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-600 to-brand-700 py-3.5 text-sm font-bold text-white shadow-md transition hover:opacity-90 disabled:opacity-60"
                >
                  <Send size={15} /> {isPending ? "Mengirim..." : "Kirim Pesan"}
                </button>
              </form>
            )}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
