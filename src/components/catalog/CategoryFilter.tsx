import Link from "next/link";

export function CategoryFilter({
  categories,
  active,
}: {
  categories: { name: string; slug: string }[];
  active?: string;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <FilterPill href="/" active={!active} label="Semua" />
      {categories.map((category) => (
        <FilterPill
          key={category.slug}
          href={`/kategori/${encodeURIComponent(category.slug)}`}
          active={active === category.slug}
          label={category.name}
        />
      ))}
    </div>
  );
}

function FilterPill({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`shrink-0 rounded-full px-5 py-2 text-sm font-medium transition ${
        active
          ? "bg-ink-950 text-white shadow-sm"
          : "border border-ink-900/15 bg-white text-ink-700 hover:border-ink-900/30"
      }`}
    >
      {label}
    </Link>
  );
}
