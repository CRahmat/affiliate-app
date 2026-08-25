import { prisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { ComponentUploadWizard } from "@/components/platform/ComponentUploadWizard";

export const metadata = { title: "Upload Template Komponen — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function ComponentUploadPage() {
  await requirePlatformAdmin();

  const categories = await prisma.componentCategory.findMany({
    where: { IsDeleted: false },
    orderBy: { sortOrder: "asc" },
    select: { id: true, key: true, label: true },
  });

  return <ComponentUploadWizard categories={categories} />;
}
