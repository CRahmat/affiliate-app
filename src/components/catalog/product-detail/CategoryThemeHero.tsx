import Link from "next/link";
import { getCategoryTheme } from "@/lib/categoryThemes";

export function CategoryThemeHero({
  category,
}: {
  category: { name: string; slug: string; themeKey: string };
}) {
  const theme = getCategoryTheme(category.themeKey);

  return (
    <div
      className="mb-8 overflow-hidden rounded-3xl px-5 py-7 sm:px-8 sm:py-9"
      style={{ backgroundColor: theme.band }}
    >
      <Link
        href={`/kategori/${encodeURIComponent(category.slug)}`}
        className="text-xs font-semibold uppercase tracking-[0.2em] transition hover:opacity-75"
        style={{ color: theme.accent }}
      >
        {category.name}
      </Link>
      <p className="mt-2 max-w-lg text-sm" style={{ color: theme.bandText, opacity: 0.7 }}>
        Bagian dari koleksi {category.name} pilihan kami — dikurasi supaya kamu cepat menemukan yang cocok.
      </p>
    </div>
  );
}
