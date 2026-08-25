import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { ThemeBlockBuilder } from "@/components/admin/page-builder/ThemeBlockBuilder";
import { parseThemeBlocks } from "@/lib/pageBlocks";
import { saveThemeContentAction } from "@/app/platform/(dashboard)/themes/actions";

export const metadata = { title: "Kelola Konten Tema — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function ThemeBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePlatformAdmin();

  const { id } = await params;

  const theme = await prisma.theme.findUnique({
    where: { id },
    select: {
      id: true,
      label: true,
      blocks: true,
    },
  });

  if (!theme) notFound();

  const [headerComponents, footerComponents, customComponentRows] = await Promise.all([
    prisma.component.findMany({
      where: { placement: "HEADER", status: "ACTIVE", IsDeleted: false },
      select: { name: true, slug: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.component.findMany({
      where: { placement: "FOOTER", status: "ACTIVE", IsDeleted: false },
      select: { name: true, slug: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.component.findMany({
      where: { placement: "FLEXIBLE", status: "ACTIVE", sourceType: "CUSTOM", reviewStatus: "APPROVED", IsDeleted: false },
      select: {
        id: true,
        name: true,
        htmlTemplate: true,
        cssSource: true,
        fieldSchema: true,
        categoryRef: { select: { key: true, label: true } },
      },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const customComponents = customComponentRows.map((c) => ({
    id: c.id,
    name: c.name,
    categoryKey: c.categoryRef.key,
    categoryLabel: c.categoryRef.label,
    htmlTemplate: c.htmlTemplate,
    cssSource: c.cssSource,
    fieldSchema: c.fieldSchema,
  }));

  return (
    <ThemeBlockBuilder
      themeId={theme.id}
      themeLabel={theme.label}
      initialBlocks={parseThemeBlocks(theme.blocks)}
      headerComponents={headerComponents}
      footerComponents={footerComponents}
      customComponents={customComponents}
      saveAction={saveThemeContentAction}
    />
  );
}
