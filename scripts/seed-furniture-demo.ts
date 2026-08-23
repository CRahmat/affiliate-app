/**
 * Data demo sementara untuk QA visual homepage terhadap referensi desain furniture —
 * BUKAN bagian dari prisma/seed.ts utama (supaya tidak ikut ke instalasi baru). Jalankan
 * sekali di database dev: `npx tsx scripts/seed-furniture-demo.ts`. Aman dijalankan
 * berulang (upsert by slug).
 */
import { PrismaClient } from "@prisma/client";
import { getDominantColor } from "../src/lib/dominantColor";

const prisma = new PrismaClient();

async function main() {
  const organization = await prisma.organization.findFirst({ orderBy: { createdAt: "asc" } });
  if (!organization) throw new Error("Belum ada Organization — jalankan `npm run db:seed` dulu.");

  const platform =
    (await prisma.platform.findFirst({ where: { organizationId: organization.id } })) ??
    (await prisma.platform.create({
      data: { organizationId: organization.id, name: "Shopee", slug: "shopee", color: "orange", sortOrder: 0 },
    }));

  const brand = await prisma.brand.upsert({
    where: { organizationId_slug: { organizationId: organization.id, slug: "furniture-living" } },
    update: {},
    create: {
      organizationId: organization.id,
      name: "Furniture Living",
      slug: "furniture-living",
      themeKey: "bakery-orange",
      sortOrder: 99,
    },
  });

  const category = await prisma.category.upsert({
    where: { brandId_slug: { brandId: brand.id, slug: "furniture" } },
    update: {},
    create: {
      organizationId: organization.id,
      brandId: brand.id,
      name: "Furniture",
      slug: "furniture",
      themeKey: "bakery-orange",
      sortOrder: 0,
    },
  });

  const items = [
    {
      name: "Luna Sofa",
      slug: "luna-sofa",
      price: 14900,
      compareAtPrice: null,
      badge: "Popular",
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700&q=80",
      description: "Sofa lengkung dengan bantalan empuk, desain minimalis untuk ruang tamu modern.",
    },
    {
      name: "Vera Wardrobe",
      slug: "vera-wardrobe",
      price: 38900,
      compareAtPrice: null,
      badge: "Best Seller",
      imageUrl: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=700&q=80",
      description: "Lemari pakaian dengan finishing kayu natural, ruang penyimpanan luas.",
    },
    {
      name: "Nova Chair",
      slug: "nova-chair",
      price: 12900,
      compareAtPrice: null,
      badge: "Trending",
      imageUrl: "https://images.unsplash.com/photo-1592078615290-033ee584e267?w=700&q=80",
      description: "Kursi santai berbahan bouclé dengan kaki kayu solid.",
    },
    {
      name: "Aura Vanity",
      slug: "aura-vanity",
      price: 27900,
      compareAtPrice: null,
      badge: "Premium",
      imageUrl: "https://images.unsplash.com/photo-1517705008128-361805f42e86?w=700&q=80",
      description: "Meja rias dengan cermin bundar dan laci penyimpanan.",
    },
    {
      name: "Maison Bed",
      slug: "maison-bed",
      price: 60000,
      compareAtPrice: 75000,
      badge: null,
      imageUrl: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=700&q=80",
      description: "Dipan dengan headboard berlapis kain, nyaman dan elegan untuk kamar tidur utama.",
    },
    {
      name: "Noir Chair",
      slug: "noir-chair",
      price: 80000,
      compareAtPrice: 114000,
      badge: null,
      imageUrl: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=700&q=80",
      description: "Kursi aksen dengan sandaran melengkung dan kaki kayu berwarna gelap.",
    },
  ];

  for (const [index, item] of items.entries()) {
    const dominantColor = await getDominantColor(item.imageUrl).catch(() => null);

    const product = await prisma.product.upsert({
      where: { organizationId_slug: { organizationId: organization.id, slug: item.slug } },
      update: {
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        badge: item.badge,
        imageUrl: item.imageUrl,
        description: item.description,
        dominantColor,
      },
      create: {
        organizationId: organization.id,
        categoryId: category.id,
        brandId: brand.id,
        name: item.name,
        slug: item.slug,
        price: item.price,
        compareAtPrice: item.compareAtPrice,
        badge: item.badge,
        imageUrl: item.imageUrl,
        description: item.description,
        dominantColor,
        sortOrder: index,
      },
    });

    const existingLink = await prisma.productPlatformLink.findFirst({ where: { productId: product.id } });
    if (!existingLink) {
      await prisma.productPlatformLink.create({
        data: {
          productId: product.id,
          platformId: platform.id,
          affiliateUrl: "https://shopee.co.id/",
          sortOrder: 0,
        },
      });
    }

    const existingReview = await prisma.productReview.findFirst({ where: { productId: product.id } });
    if (!existingReview) {
      await prisma.productReview.create({
        data: {
          productId: product.id,
          reviewerName: index % 2 === 0 ? "Bayu S." : "Citra M.",
          rating: 5,
          comment: "Kualitas sesuai foto, pengiriman rapi. Bakal beli lagi untuk furniture lain.",
        },
      });
    }
  }

  console.log(`Selesai. Brand: /merk/${brand.slug}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
