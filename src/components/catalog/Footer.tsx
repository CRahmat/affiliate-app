"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Gem, Mail, MessageCircle } from "lucide-react";

export function Footer({
  siteName,
  description,
  contactWhatsapp,
  contactEmail,
}: {
  siteName: string;
  description: string;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
}) {
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubscribed(true);
  }

  return (
    <footer className="mt-auto bg-cream-100 px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-ink-950 to-ink-950 px-6 py-12 text-cream-100 sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

        <div className="relative grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.9fr_1.1fr]">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-ink-950">
                <Gem size={16} />
              </span>
              <span className="text-2xl font-bold tracking-tight">{siteName}</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-cream-100/70">{description}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100/50">Tautan Cepat</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-cream-100/80">
              <li>
                <Link href="/" className="transition hover:text-white">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/halaman" className="transition hover:text-white">
                  Semua Merek
                </Link>
              </li>
            </ul>
          </div>

          {(contactWhatsapp || contactEmail) && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100/50">Kontak</h3>
              <ul className="mt-4 flex flex-col gap-2.5 text-sm">
                {contactWhatsapp && (
                  <li>
                    <a
                      href={`https://wa.me/${contactWhatsapp.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-cream-100/80 transition hover:text-white"
                    >
                      <MessageCircle size={14} /> {contactWhatsapp}
                    </a>
                  </li>
                )}
                {contactEmail && (
                  <li>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="flex items-center gap-1.5 text-cream-100/80 transition hover:text-white"
                    >
                      <Mail size={14} /> {contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100/50">Newsletter</h3>
            <p className="mt-4 text-sm text-cream-100/70">Info promo & produk baru langsung ke email kamu.</p>
            {subscribed ? (
              <p className="mt-3 text-sm font-semibold text-white">Terima kasih! Segera hadir.</p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-3 flex items-center gap-1 rounded-full bg-white/10 p-1 pl-3">
                <Mail size={13} className="shrink-0 text-cream-100/60" />
                <input
                  type="email"
                  required
                  placeholder="Alamat email"
                  className="w-full min-w-0 bg-transparent px-2 py-1.5 text-sm text-white outline-none placeholder:text-cream-100/40"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-ink-950 transition hover:bg-cream-100"
                >
                  Kirim
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="relative mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
          <p className="text-xs text-cream-100/50">
            © {new Date().getFullYear()} {siteName}. Semua tautan mengarah ke platform pihak ketiga.
          </p>
          <Link
            href="/halaman"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-sm transition hover:bg-cream-100"
          >
            Jelajahi Merek
          </Link>
        </div>
      </div>
    </footer>
  );
}
