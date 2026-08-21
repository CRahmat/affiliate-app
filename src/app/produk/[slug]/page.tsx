import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getProductBySlug, getRelatedProducts, getCategoriesWithProducts } from "@/lib/products";
import { getSiteSettings } from "@/lib/settings";
import { Footer } from "@/components/catalog/Footer";
import { renderProductTemplate } from "@/components/catalog/product-detail/templates";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };

  const description = (product.description ?? product.name).slice(0, 155);

  return {
    title: `${product.name} — ${product.category.name}`,
    description,
    alternates: { canonical: `/produk/${slug}` },
    openGraph: {
      title: product.name,
      description,
      images: [product.imageUrl],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);

  if (!product) notFound();

  const [relatedProducts, categories] = await Promise.all([
    getRelatedProducts(product.categoryId, product.id),
    getCategoriesWithProducts(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? product.name,
    image: [product.imageUrl, ...product.images.map((i) => i.url)],
    category: product.category.name,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "IDR",
      availability: "https://schema.org/InStock",
      url: product.affiliateUrl,
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAverage,
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <header className="border-b border-ink-900/8 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-950 text-sm font-black text-white">
              {settings.siteName.charAt(0)}
            </span>
            <span className="text-lg font-extrabold tracking-tight text-ink-950">{settings.siteName}</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium text-ink-500 transition hover:text-ink-900"
          >
            <ArrowLeft size={15} /> Kembali ke Katalog
          </Link>
        </div>
      </header>

      <main className="w-full flex-1 bg-white px-4 py-8 sm:px-6 sm:py-10">
        <div className="mx-auto max-w-7xl">
          {renderProductTemplate(product.category.detailTemplate, { product, relatedProducts })}
        </div>
      </main>

      <Footer
        siteName={settings.siteName}
        description={settings.footerDescription}
        categories={categories}
        contactWhatsapp={settings.contactWhatsapp}
        contactEmail={settings.contactEmail}
      />
    </>
  );
}
