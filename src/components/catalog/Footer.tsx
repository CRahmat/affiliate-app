import Link from "next/link";
import { ArrowUp, Mail, MessageCircle } from "lucide-react";

export function Footer({
  siteName,
  description,
  categories = [],
  contactWhatsapp,
  contactEmail,
}: {
  siteName: string;
  description: string;
  categories?: { name: string; slug: string }[];
  contactWhatsapp?: string | null;
  contactEmail?: string | null;
}) {
  return (
    <footer className="mt-auto bg-white px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-ink-950 px-6 py-12 text-cream-100 sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-white/5 blur-3xl" />

        <div className="relative flex flex-wrap gap-x-12 gap-y-10">
          <div className="w-full max-w-sm sm:flex-1">
            <h2 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">{siteName}</h2>
            <p className="mt-3 text-sm leading-relaxed text-cream-100/70">{description}</p>

            <Link
              href="/produk"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-sm transition hover:bg-cream-100"
            >
              Jelajahi Produk <ArrowUp size={15} className="rotate-45" />
            </Link>
          </div>

          {categories.length > 0 && (
            <div className="shrink-0">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100/50">Kategori</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {categories.slice(0, 6).map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={`/kategori/${encodeURIComponent(category.slug)}`}
                      className="text-sm text-cream-100/80 transition hover:text-white"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {(contactWhatsapp || contactEmail) && (
            <div className="shrink-0">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100/50">Kontak</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {contactWhatsapp && (
                  <li>
                    <a
                      href={`https://wa.me/${contactWhatsapp.replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-sm text-cream-100/80 transition hover:text-white"
                    >
                      <MessageCircle size={14} /> {contactWhatsapp}
                    </a>
                  </li>
                )}
                {contactEmail && (
                  <li>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="flex items-center gap-1.5 text-sm text-cream-100/80 transition hover:text-white"
                    >
                      <Mail size={14} /> {contactEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="relative mt-12 border-t border-white/10 pt-6 text-xs text-cream-100/50">
          <p>
            © {new Date().getFullYear()} {siteName}. Semua tautan mengarah ke platform pihak ketiga.
          </p>
        </div>
      </div>
    </footer>
  );
}
