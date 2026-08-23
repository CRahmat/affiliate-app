"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Mail } from "lucide-react";

export function NewsletterSection({
  heading = "Dapatkan Info Promo & Produk Baru",
  subtitle = "Daftarkan emailmu untuk jadi yang pertama tahu koleksi dan penawaran terbaru.",
  imageUrl,
}: {
  heading?: string;
  subtitle?: string;
  imageUrl: string | null;
}) {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-700 px-6 py-14 sm:px-12">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-10">
          <div className="max-w-md">
            <h2 className="text-2xl font-bold uppercase leading-tight tracking-tight text-white sm:text-3xl">
              {heading}
            </h2>
            <p className="mt-3 text-sm text-white/80">{subtitle}</p>

            {submitted ? (
              <p className="mt-6 text-sm font-semibold text-white">
                Terima kasih! Fitur berlangganan email segera hadir.
              </p>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mt-6 flex max-w-sm items-center gap-1 rounded-full bg-white/95 p-1.5 pl-4"
              >
                <Mail size={15} className="shrink-0 text-ink-500" />
                <input
                  type="email"
                  required
                  placeholder="Alamat email"
                  className="w-full min-w-0 bg-transparent px-2 text-sm text-ink-900 outline-none placeholder:text-ink-400"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-ink-950 px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-85 active:scale-[0.97]"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>

          {imageUrl && (
            <div className="relative hidden h-48 w-48 shrink-0 -my-6 rotate-6 sm:block">
              <Image src={imageUrl} alt="" fill sizes="192px" className="object-contain drop-shadow-2xl" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
