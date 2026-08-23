/**
 * Data demo tema "sarab" (restoran/fast-food) untuk QA visual — bukan bagian dari
 * prisma/seed.ts utama. Jalankan sekali di database dev:
 * `npx tsx scripts/seed-sarab-demo.ts`. Aman dijalankan berulang.
 */
import { PrismaClient } from "@prisma/client";
import { getDominantColor } from "../src/lib/dominantColor";

const prisma = new PrismaClient();

async function main() {
  const organization = await prisma.organization.findFirst({ orderBy: { createdAt: "asc" } });
  if (!organization) throw new Error("Belum ada Organization — jalankan `npm run db:seed` dulu.");

  await prisma.siteSetting.upsert({
    where: { organizationId: organization.id },
    update: {
      siteName: "Sarab",
      tagline: "Fast Food & Restaurant",
      heroDescription:
        "Rasakan cita rasa berani dari bahan premium pilihan. Dari burger renyah sampai pizza gourmet — setiap gigitan adalah petualangan.",
      contactWhatsapp: "6281234567890",
      contactEmail: "hello@sarabfood.com",
      contactAddress: "Jl. Rasa No. 42, Jakarta",
      homeTheme: "sarab",
      businessHours: [
        { day: "Senin - Selasa", open: "", close: "", closed: true },
        { day: "Rabu - Kamis", open: "09.00", close: "22.00", closed: false },
        { day: "Jumat", open: "09.00", close: "23.00", closed: false },
        { day: "Sabtu", open: "10.00", close: "23.30", closed: false },
        { day: "Minggu", open: "11.00", close: "21.00", closed: false },
      ],
    },
    create: {
      organizationId: organization.id,
      siteName: "Sarab",
      tagline: "Fast Food & Restaurant",
      heroDescription:
        "Rasakan cita rasa berani dari bahan premium pilihan. Dari burger renyah sampai pizza gourmet — setiap gigitan adalah petualangan.",
      footerDescription:
        "Kami menghadirkan cita rasa terbaik dunia dalam pengalaman yang cepat, ramah, dan terjangkau. Setiap hidangan dibuat dengan sepenuh hati.",
      contactWhatsapp: "6281234567890",
      contactEmail: "hello@sarabfood.com",
      contactAddress: "Jl. Rasa No. 42, Jakarta",
      homeTheme: "sarab",
      businessHours: [
        { day: "Senin - Selasa", open: "", close: "", closed: true },
        { day: "Rabu - Kamis", open: "09.00", close: "22.00", closed: false },
        { day: "Jumat", open: "09.00", close: "23.00", closed: false },
        { day: "Sabtu", open: "10.00", close: "23.30", closed: false },
        { day: "Minggu", open: "11.00", close: "21.00", closed: false },
      ],
    },
  });

  const platform =
    (await prisma.platform.findFirst({ where: { organizationId: organization.id } })) ??
    (await prisma.platform.create({
      data: { organizationId: organization.id, name: "Shopee", slug: "shopee", color: "orange", sortOrder: 0 },
    }));

  const brand = await prisma.brand.upsert({
    where: { organizationId_slug: { organizationId: organization.id, slug: "sarab-kitchen" } },
    update: {},
    create: {
      organizationId: organization.id,
      name: "Sarab Kitchen",
      slug: "sarab-kitchen",
      themeKey: "bakery-orange",
      sortOrder: 100,
    },
  });

  const categoryDefs = [
    { name: "Burger", slug: "burger" },
    { name: "Pizza", slug: "pizza" },
    { name: "Ayam", slug: "ayam" },
    { name: "Wrap", slug: "wrap" },
    { name: "Dessert", slug: "dessert" },
  ];

  const categories = new Map<string, string>();
  for (const c of categoryDefs) {
    const cat = await prisma.category.upsert({
      where: { brandId_slug: { brandId: brand.id, slug: c.slug } },
      update: {},
      create: { organizationId: organization.id, brandId: brand.id, name: c.name, slug: c.slug, themeKey: "bakery-orange" },
    });
    categories.set(c.slug, cat.id);
  }

  const products = [
    {
      name: "Classic Smash Burger",
      slug: "classic-smash-burger",
      category: "burger",
      price: 45000,
      compareAtPrice: 58000,
      badge: "Populer",
      imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700&q=80",
      description: "Double smashed patty, keju cheddar, bawang karamel, acar rumahan, dan saus rahasia di roti brioche panggang.",
    },
    {
      name: "Margherita Royale Pizza",
      slug: "margherita-royale-pizza",
      category: "pizza",
      price: 62000,
      compareAtPrice: null,
      badge: "Baru",
      imageUrl: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=700&q=80",
      description: "Tomat San Marzano, mozzarella buffalo segar, daun basil, dan minyak truffle di atas adonan sourdough.",
    },
    {
      name: "Nashville Hot Chicken",
      slug: "nashville-hot-chicken",
      category: "ayam",
      price: 38000,
      compareAtPrice: 52000,
      badge: "Best Seller",
      imageUrl: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=700&q=80",
      description: "Ayam goreng ekstra renyah dengan bumbu Nashville pedas, madu, dan acar di roti brioche panggang.",
    },
    {
      name: "Loaded Fajita Wrap",
      slug: "loaded-fajita-wrap",
      category: "wrap",
      price: 33000,
      compareAtPrice: null,
      badge: null,
      imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700&q=80",
      description: "Ayam panggang, paprika dan bawang tumis, krim asam, guacamole segar dalam tortilla gandum hangat.",
    },
    {
      name: "Nutella Lava Cake",
      slug: "nutella-lava-cake",
      category: "dessert",
      price: 28000,
      compareAtPrice: 36000,
      badge: "Baru",
      imageUrl: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=700&q=80",
      description: "Kue cokelat lumer hangat dengan isian Nutella, disajikan bersama es krim vanilla dan saus karamel.",
    },
    {
      name: "Truffle Mushroom Pasta",
      slug: "truffle-mushroom-pasta",
      category: "pizza",
      price: 55000,
      compareAtPrice: null,
      badge: "Chef's Pick",
      imageUrl: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=700&q=80",
      description: "Tagliatelle al dente dengan jamur liar, black truffle, parmesan tua, dan mentega bawang putih.",
    },
  ];

  for (const [index, item] of products.entries()) {
    const dominantColor = await getDominantColor(item.imageUrl).catch(() => null);
    await prisma.product.upsert({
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
        categoryId: categories.get(item.category)!,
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
  }

  const allProducts = await prisma.product.findMany({ where: { brandId: brand.id }, select: { id: true } });
  for (const [i, p] of allProducts.entries()) {
    const link = await prisma.productPlatformLink.findFirst({ where: { productId: p.id } });
    if (!link) {
      await prisma.productPlatformLink.create({
        data: { productId: p.id, platformId: platform.id, affiliateUrl: "https://shopee.co.id/", sortOrder: 0 },
      });
    }
    const review = await prisma.productReview.findFirst({ where: { productId: p.id } });
    if (!review) {
      await prisma.productReview.create({
        data: {
          productId: p.id,
          reviewerName: i % 2 === 0 ? "Rangga P." : "Melati S.",
          rating: 5,
          comment: "Rasanya juara, porsinya pas, dan pengantarannya cepat. Bakal pesan lagi!",
        },
      });
    }
  }

  const staff = [
    { name: "Alicia Mortel", role: "Head Chef", experienceYears: 12, imageUrl: "https://images.unsplash.com/photo-1583394293214-28ded15ee548?w=500&q=80" },
    { name: "Michael Corvin", role: "Grill Master", experienceYears: 8, imageUrl: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=500&q=80" },
    { name: "Farah Chowdel", role: "Pastry Chef", experienceYears: 10, imageUrl: "https://images.unsplash.com/photo-1607631568010-a87245c0daf8?w=500&q=80" },
    { name: "William Latnum", role: "Pizza Artisan", experienceYears: 9, imageUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=500&q=80" },
  ];
  for (const [i, s] of staff.entries()) {
    const existing = await prisma.staffMember.findFirst({ where: { organizationId: organization.id, name: s.name } });
    if (!existing) {
      await prisma.staffMember.create({ data: { organizationId: organization.id, ...s, sortOrder: i } });
    }
  }

  const milestones = [
    { year: "2012", title: "Evolusi Restoran", description: "Sarab membuka diner pertama berkapasitas 20 kursi. Dalam 3 bulan, antrean mengular setiap malam." },
    { year: "2015", title: "Fine Dining & Konsep Baru", description: "Memperkenalkan menu tasting signature dan merekrut chef pertama lulusan Michelin." },
    { year: "2019", title: "Asal Mula Fast Food Modern", description: "Meluncurkan lini fast-food, memadukan kualitas gourmet dengan kecepatan. Meraih 3 penghargaan kuliner nasional." },
    { year: "2026", title: "Ekspansi Nasional", description: "Kini beroperasi di 8 kota dengan platform pengantaran online yang melayani ribuan pesanan tiap minggu." },
  ];
  for (const [i, m] of milestones.entries()) {
    const existing = await prisma.milestone.findFirst({ where: { organizationId: organization.id, year: m.year } });
    if (!existing) {
      await prisma.milestone.create({ data: { organizationId: organization.id, ...m, sortOrder: i } });
    }
  }

  const articles = [
    {
      title: "Fast Food Sehat: Mitos atau Kenyataan?",
      slug: "fast-food-sehat-mitos-atau-kenyataan",
      excerpt: "Membahas bagaimana dapur modern menyeimbangkan kecepatan penyajian dengan kualitas gizi.",
      coverImageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=700&q=80",
      author: "James Writer",
      tag: "Makanan & Kesehatan",
    },
    {
      title: "Apakah Fast Food Makin Sehat? Ini Temuannya",
      slug: "apakah-fast-food-makin-sehat",
      excerpt: "Tren bahan segar dan porsi seimbang mulai mengubah wajah industri fast food.",
      coverImageUrl: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=700&q=80",
      author: "Sarah Grain",
      tag: "Sains Pangan",
    },
    {
      title: "Resep Rumahan: Ayam Crispy Ala Restoran",
      slug: "resep-ayam-crispy-ala-restoran",
      excerpt: "Rahasia dapur kami untuk lapisan tepung super renyah yang bisa kamu coba di rumah.",
      coverImageUrl: "https://images.unsplash.com/photo-1562967914-608f82629710?w=700&q=80",
      author: "Chef Marcus",
      tag: "Resep",
    },
  ];
  for (const [i, a] of articles.entries()) {
    await prisma.article.upsert({
      where: { organizationId_slug: { organizationId: organization.id, slug: a.slug } },
      update: {},
      create: { organizationId: organization.id, ...a, sortOrder: i },
    });
  }

  console.log("Selesai. Tema aktif: sarab — buka http://localhost:3000/");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
