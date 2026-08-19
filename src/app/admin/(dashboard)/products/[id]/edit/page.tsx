import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/ProductForm";
import { updateProductAction } from "@/app/admin/actions";

export const metadata = { title: "Edit Produk — Affiliate App" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    notFound();
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-ink-900">Edit Produk</h1>
      <ProductForm
        action={updateProductAction}
        submitLabel="Simpan Perubahan"
        defaultValues={{
          id: product.id,
          name: product.name,
          category: product.category,
          platform: product.platform,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          badge: product.badge,
          imageUrl: product.imageUrl,
          affiliateUrl: product.affiliateUrl,
        }}
      />
    </div>
  );
}
