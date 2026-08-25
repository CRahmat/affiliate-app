import { prisma } from "@/lib/prisma";
import { uniqueSlugFrom } from "@/lib/slugify";

/** Slug unik untuk baris `Component`, dipakai baik lewat form manual (`components/actions.ts`)
 * maupun approval hasil upload template (`components/upload/actions.ts`). */
export async function uniqueComponentSlug(name: string, ignoreId?: string): Promise<string> {
  return uniqueSlugFrom(
    name,
    "komponen",
    (slug, ignore) =>
      prisma.component
        .findFirst({ where: { slug, ...(ignore ? { id: { not: ignore } } : {}) }, select: { id: true } })
        .then((r) => r !== null),
    ignoreId
  );
}
