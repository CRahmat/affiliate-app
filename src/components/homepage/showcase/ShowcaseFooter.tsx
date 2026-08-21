import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";

export function ShowcaseFooter({
  siteName,
  description,
  categories,
  contactWhatsapp,
  contactEmail,
}: {
  siteName: string;
  description: string;
  categories: { name: string; slug: string }[];
  contactWhatsapp: string | null;
  contactEmail: string | null;
}) {
  return (
    <footer className="mt-auto bg-ink-950 px-4 pb-4 text-cream-100 sm:px-6">
      <div className="mx-auto max-w-7xl rounded-3xl px-6 py-12 sm:px-10 sm:py-14">
        <div className="flex flex-wrap gap-x-12 gap-y-10">
          <div className="w-full max-w-xs sm:flex-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-black text-ink-950">
                {siteName.charAt(0)}
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">{siteName}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-cream-100/60">{description}</p>
          </div>

          {categories.length > 0 && (
            <div className="shrink-0">
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-cream-100/50">Kategori</h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {categories.map((category) => (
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

        <div className="mt-12 border-t border-white/10 pt-6 text-xs text-cream-100/50">
          <p>
            © {new Date().getFullYear()} {siteName}. Semua tautan mengarah ke platform pihak ketiga.
          </p>
        </div>
      </div>
    </footer>
  );
}
