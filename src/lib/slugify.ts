export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Cari slug unik dengan menambah suffix `-2`, `-3`, dst. kalau sudah dipakai — `exists` mengecek
 * ketersediaan lewat model Prisma manapun (opsional mengecualikan satu id, buat update). */
export async function uniqueSlugFrom(
  name: string,
  fallback: string,
  exists: (slug: string, ignoreId?: string) => Promise<boolean>,
  ignoreId?: string
): Promise<string> {
  const base = slugify(name) || fallback;
  let slug = base;
  let suffix = 2;
  while (await exists(slug, ignoreId)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }
  return slug;
}
