import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { AccessDenied } from "@/components/admin/AccessDenied";
import { BrandBuilder } from "@/components/admin/brand-builder/BrandBuilder";
import { parseBrandBlocks } from "@/lib/brandBlocks";

export const metadata = { title: "Landing Page Merek — Affiliate App CMS" };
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

  return (
    <BrandBuilder
      brandId={brand.id}
      brandName={brand.name}
      brandSlug={brand.slug}
      initialBlocks={parseBrandBlocks(brand.blocks)}
      products={products}
    />
  );
}
