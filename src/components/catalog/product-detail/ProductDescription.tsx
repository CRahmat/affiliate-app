import type { CategoryTheme } from "@/lib/categoryThemes";

export function ProductDescription({
  description,
  theme,
}: {
  description: string | null;
  theme: CategoryTheme;
}) {
  if (!description) return null;

  return (
    <div>
      <h2 className="flex items-center gap-2 text-sm font-bold text-ink-900">
        <span className="h-4 w-1 rounded-full" style={{ backgroundColor: theme.accent }} aria-hidden />
        Deskripsi Produk
      </h2>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-ink-700">{description}</p>
    </div>
  );
}
