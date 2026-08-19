import Link from "next/link";

export function CategoryFilter({
  categories,
  active,
}: {
  categories: string[];
  active?: string;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <FilterPill href="/" active={!active} label="Semua" />
      {categories.map((category) => (
        <FilterPill
          key={category}
          href={`/?category=${encodeURIComponent(category)}`}
          active={active === category}
          label={category}
        />
      ))}
    </div>
  );
}

function FilterPill({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
        active
          ? "bg-ink-900 text-white"
          : "bg-cream-50 text-ink-700 ring-1 ring-ink-900/10 hover:bg-ink-900/5"
      }`}
    >
      {label}
    </Link>
  );
}
