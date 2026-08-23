import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { ComponentsManager } from "@/components/platform/ComponentsManager";

export const metadata = { title: "Komponen — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformComponentsPage() {
  await requirePlatformAdmin();

  const components = await prisma.component.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      category: true,
      placement: true,
      description: true,
      thumbnailUrl: true,
      status: true,
    },
  });

  return <ComponentsManager components={components} />;
}
