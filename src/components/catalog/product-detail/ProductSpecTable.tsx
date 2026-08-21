import type { ProductSpecification } from "@/lib/products";
import { getCategoryTheme } from "@/lib/categoryThemes";

export function ProductSpecTable({
  specifications,
  themeKey,
}: {
  specifications: ProductSpecification[];
  themeKey: string;
}) {
  if (specifications.length === 0) return null;
  const theme = getCategoryTheme(themeKey);

  return (
    <div>
      <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
        <span className="h-4 w-1 rounded-full" style={{ backgroundColor: theme.accent }} aria-hidden />
        Spesifikasi
      </h2>
      <dl className="mt-3 overflow-hidden rounded-xl ring-1 ring-ink-900/8">
        {specifications.map((spec, i) => (
          <div
            key={spec.label + i}
            className={`flex gap-4 px-4 py-2.5 text-sm ${i % 2 === 0 ? "bg-cream-50" : "bg-white"}`}
          >
            <dt className="w-2/5 shrink-0 font-medium text-ink-500">{spec.label}</dt>
            <dd className="text-ink-900">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
