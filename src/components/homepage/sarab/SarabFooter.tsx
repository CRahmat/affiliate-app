import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone, UtensilsCrossed } from "lucide-react";

export function SarabFooter({
  siteName,
  description,
  contactAddress,
  contactWhatsapp,
  contactEmail,
}: {
  siteName: string;
  description: string;
  contactAddress?: string | null;
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
}) {
  return (
    <footer className="bg-ink-950 px-4 pt-16 text-white sm:px-6">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.1fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-accent-500 text-white">
              <UtensilsCrossed size={17} />
            </span>
            <span className="font-display text-2xl font-black">{siteName}</span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-white/55">{description}</p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Tautan Cepat</h4>
          <ul className="flex flex-col gap-2.5 text-sm text-white/65">
            <li>
              <Link href="/" className="flex items-center gap-1.5 transition hover:text-white">
                <ChevronRight size={12} /> Beranda
              </Link>
            </li>
            <li>
              <Link href="/produk" className="flex items-center gap-1.5 transition hover:text-white">
                <ChevronRight size={12} /> Menu
              </Link>
            </li>
            <li>
              <Link href="/halaman" className="flex items-center gap-1.5 transition hover:text-white">
                <ChevronRight size={12} /> Merek
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-white">Hubungi Kami</h4>
          <div className="flex flex-col gap-3 text-sm text-white/65">
            {contactAddress && (
              <div className="flex items-start gap-2.5">
                <MapPin size={14} className="mt-0.5 shrink-0 text-brand-500" /> {contactAddress}
              </div>
            )}
            {contactWhatsapp && (
              <div className="flex items-center gap-2.5">
                <Phone size={14} className="shrink-0 text-brand-500" /> {contactWhatsapp}
              </div>
            )}
            {contactEmail && (
              <div className="flex items-center gap-2.5">
                <Mail size={14} className="shrink-0 text-brand-500" /> {contactEmail}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-xs text-white/40">
          <p>
            © {new Date().getFullYear()} {siteName}. Semua tautan mengarah ke platform pihak ketiga.
          </p>
        </div>
      </div>
    </footer>
  );
}
