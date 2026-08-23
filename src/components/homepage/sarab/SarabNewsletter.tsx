"use client";

import { useState, type FormEvent } from "react";
import { Lock, Mail, Send } from "lucide-react";
import { ScrollReveal } from "@/components/catalog/ScrollReveal";

export function SarabNewsletter() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-600 to-brand-700 px-4 py-16 sm:px-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

      <ScrollReveal className="relative mx-auto max-w-xl text-center">
        <span className="font-script block text-2xl text-white/80">Stay Connected</span>
        <h2 className="font-display mt-1 text-2xl font-black text-white sm:text-3xl">
          Berlangganan &amp; Dapatkan <span className="text-accent-100">Promo Eksklusif</span>
        </h2>
        <p className="mt-3 text-sm text-white/80">
          Dapatkan diskon 15% untuk pesanan pertama plus akses lebih awal ke menu baru.
        </p>

        {submitted ? (
          <p className="mt-6 text-sm font-semibold text-white">Terima kasih! Fitur berlangganan email segera hadir.</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 flex items-center gap-1 rounded-full bg-white/95 p-1.5 pl-4">
            <Mail size={15} className="shrink-0 text-ink-500" />
            <input
              type="email"
              required
              placeholder="Alamat email kamu..."
              className="w-full min-w-0 bg-transparent px-2 text-sm text-ink-900 outline-none placeholder:text-ink-400"
            />
            <button
              type="submit"
              className="flex shrink-0 items-center gap-1.5 rounded-full bg-ink-950 px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-85"
            >
              <Send size={13} /> Subscribe
            </button>
          </form>
        )}

        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-white/50">
          <Lock size={11} /> Tanpa spam, berhenti berlangganan kapan saja.
        </p>
      </ScrollReveal>
    </section>
  );
}
