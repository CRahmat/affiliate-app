import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { ThemesManager } from "@/components/platform/ThemesManager";

export const metadata = { title: "Tema — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformThemesPage() {
  await requirePlatformAdmin();

  const themes = await prisma.theme.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      key: true,
      label: true,
      mode: true,
      accent: true,
      accentSoft: true,
      band: true,
      bandText: true,
    },
  });

  return <ThemesManager themes={themes} />;
}
