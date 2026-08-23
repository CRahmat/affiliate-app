import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { ThemeBuilder } from "@/components/platform/ThemeBuilder";
import { parseThemeBlocks } from "@/lib/brandBlocks";

export const metadata = { title: "Kelola Konten Tema — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function ThemeBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePlatformAdmin();

  const { id } = await params;

  const theme = await prisma.theme.findUnique({
    where: { id },
    select: {
      id: true,
      key: true,
      label: true,
      mode: true,
      accent: true,
      accentSoft: true,
      band: true,
      bandText: true,
      headerVariant: true,
      blocks: true,
    },
  });

  if (!theme) notFound();

  return (
    <ThemeBuilder
      themeId={theme.id}
      themeKey={theme.key}
      themeLabel={theme.label}
      mode={theme.mode}
      accent={theme.accent}
      accentSoft={theme.accentSoft}
      band={theme.band}
      bandText={theme.bandText}
      initialHeaderVariant={theme.headerVariant}
      initialBlocks={parseThemeBlocks(theme.blocks)}
    />
  );
}
