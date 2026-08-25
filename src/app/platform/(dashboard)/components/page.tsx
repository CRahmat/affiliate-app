import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { ComponentsManager } from "@/components/platform/ComponentsManager";

export const metadata = { title: "Komponen — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformComponentsPage() {
  await requirePlatformAdmin();

  const [componentRows, categories] = await Promise.all([
    prisma.component.findMany({
      where: { IsDeleted: false },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        placement: true,
        description: true,
        thumbnailUrl: true,
        status: true,
        sourceType: true,
        htmlTemplate: true,
        cssSource: true,
        fieldSchema: true,
        categoryRef: { select: { id: true, key: true, label: true } },
      },
    }),
    prisma.componentCategory.findMany({
      where: { IsDeleted: false },
      orderBy: { sortOrder: "asc" },
      select: { id: true, key: true, label: true },
    }),
  ]);

  const components = componentRows.map(({ sourceType, htmlTemplate, cssSource, fieldSchema, ...rest }) => ({
    ...rest,
    custom: sourceType === "CUSTOM" ? { htmlTemplate, cssSource, fieldSchema } : undefined,
  }));

  return <ComponentsManager components={components} categories={categories} />;
}
