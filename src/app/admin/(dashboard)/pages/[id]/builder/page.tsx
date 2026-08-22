import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { getPlatformOverrideContext } from "@/lib/organizationOverride";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { BrandBuilder } from "@/components/admin/brand-builder/BrandBuilder";
import { parseBrandBlocks } from "@/lib/brandBlocks";
import { platformSaveBrandBlocksAction } from "@/app/platform/(dashboard)/organizations/[id]/pages/actions";

export const metadata = { title: "Landing Page — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function BrandBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "brands")) return <AccessDenied />;

  const { id } = await params;

  const [brand, products] = await Promise.all([
    prisma.brand.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true, blocks: true },
    }),
    prisma.product.findMany({
      where: { brandId: id },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, imageUrl: true },
    }),
  ]);

  if (!brand) notFound();

  const override = getPlatformOverrideContext();

  return (
    <BrandBuilder
      brandId={brand.id}
      brandName={brand.name}
      brandSlug={brand.slug}
      initialBlocks={parseBrandBlocks(brand.blocks)}
      products={products}
      backHref={override ? `/platform/organizations/${override.organizationId}/pages` : "/admin/pages"}
      saveAction={override ? platformSaveBrandBlocksAction.bind(null, override.organizationId) : undefined}
      theme={override ? "platform" : "tenant"}
    />
  );
}
