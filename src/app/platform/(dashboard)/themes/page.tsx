import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { ThemesManager } from "@/components/platform/ThemesManager";
import { parseThemeBlocks } from "@/lib/pageBlocks";

export const metadata = { title: "Tema — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformThemesPage() {
  await requirePlatformAdmin();

  const themeRows = await prisma.theme.findMany({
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
      blocks: true,
    },
  });
  const themes = themeRows.map((t) => ({ ...t, blocks: parseThemeBlocks(t.blocks) }));

  const customComponentIds = [
    ...new Set(
      themes.flatMap((t) => t.blocks.filter((b) => b.type === "custom" && b.componentId).map((b) => b.componentId as string))
    ),
  ];
  const customComponents =
    customComponentIds.length > 0
      ? await prisma.component.findMany({
          where: { id: { in: customComponentIds }, IsDeleted: false },
          select: { id: true, htmlTemplate: true, cssSource: true, fieldSchema: true },
        })
      : [];

  return <ThemesManager themes={themes} customComponents={customComponents} />;
}
