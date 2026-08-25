import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { PageBuilder } from "@/components/admin/page-builder/PageBuilder";
import { parseThemeBlocks, parsePageContentBlocks } from "@/lib/pageBlocks";
import { platformSavePageBlocksAction } from "@/app/platform/(dashboard)/organizations/[id]/pages/actions";

export const metadata = { title: "Landing Page — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function PageBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "pages")) return <AccessDenied />;

  const { id } = await params;

  const [page, products] = await Promise.all([
    prisma.page.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true, themeKey: true, blocks: true },
    }),
    prisma.product.findMany({
      where: { pageId: id },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, imageUrl: true },
    }),
  ]);

  if (!page) notFound();

  const themeRow = await prisma.theme.findUnique({ where: { key: page.themeKey }, select: { blocks: true } });
  const themeBlocks = parseThemeBlocks(themeRow?.blocks);

  const customComponentIds = themeBlocks
    .filter((b) => b.type === "custom" && b.componentId)
    .map((b) => b.componentId as string);
  const customComponents =
    customComponentIds.length > 0
      ? await prisma.component.findMany({
          where: { id: { in: customComponentIds }, IsDeleted: false },
          select: { id: true, name: true, fieldSchema: true, htmlTemplate: true, cssSource: true },
        })
      : [];

  const override = getPlatformOverrideContext();

  return (
    <PageBuilder
      pageId={page.id}
      pageName={page.name}
      pageSlug={page.slug}
      themeBlocks={themeBlocks}
      initialContentBlocks={parsePageContentBlocks(page.blocks)}
      products={products}
      customComponents={customComponents}
      backHref={override ? `/platform/organizations/${override.organizationId}/pages` : "/admin/pages"}
      saveAction={override ? platformSavePageBlocksAction.bind(null, override.organizationId) : undefined}
      theme={override ? "platform" : "tenant"}
    />
  );
}
