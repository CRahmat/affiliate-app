import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { MENU_DEFINITIONS } from "../src/lib/menus";
import { slugify } from "../src/lib/slugify";
import { getDominantColor } from "../src/lib/dominantColor";

const prisma = new PrismaClient();

const ADMIN_ROLE_PRIVILEGE_KEYS = [
  "dashboard",
  "analytics",
  "products",
  "platforms",
  "brands",
  "settings",
];

const platforms = [
  { name: "Shopee", slug: "shopee", color: "orange", sortOrder: 0 },
  { name: "TikTok Shop", slug: "tiktok-shop", color: "black", sortOrder: 1 },
];

const brands = [
  {
    name: "Glow Naturals",
    slug: "glow-naturals",
    logoUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&q=80",
    themeKey: "blush-soft",
    sortOrder: 0,
    categories: [
      { name: "Serum & Treatment", slug: "serum-treatment", detailTemplate: "standard", themeKey: "blush-soft", sortOrder: 0 },
      { name: "Cleanser & Sunscreen", slug: "cleanser-sunscreen", detailTemplate: "standard", themeKey: "blush-soft", sortOrder: 1 },
    ],
  },
  {
    name: "Artisan Bakery Co",
    slug: "artisan-bakery",
    logoUrl: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=200&q=80",
    themeKey: "bakery-orange",
    sortOrder: 1,
    categories: [
      { name: "Roti", slug: "roti", detailTemplate: "standard", themeKey: "bakery-orange", sortOrder: 0 },
      { name: "Pastry & Kue", slug: "pastry-kue", detailTemplate: "standard", themeKey: "bakery-orange", sortOrder: 1 },
    ],
  },
];

const products = [
  {
    name: "Serum Niacinamide 10% + Zinc 30ml",
    categorySlug: "serum-treatment",
    platformSlug: "shopee",
    brandSlug: "glow-naturals",
    price: 39000,
    compareAtPrice: 65000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    extraPlatforms: [{ slug: "tiktok-shop", affiliateUrl: "https://shop.tiktok.com/view/product/serum-niacinamide" }],
    description:
      "Serum wajah dengan kombinasi Niacinamide 10% dan Zinc 1% untuk membantu mengontrol minyak berlebih, menyamarkan pori-pori, dan mencerahkan kulit kusam. Tekstur ringan, cepat menyerap, cocok dipakai pagi dan malam sebelum pelembap.",
    highlights: [
      "Bebas paraben & pewangi, aman untuk kulit sensitif",
      "Membantu menyamarkan pori-pori dan bekas jerawat",
      "Tekstur ringan, tidak lengket di kulit",
    ],
    specifications: [
      { label: "Volume", value: "30ml" },
      { label: "Jenis Kulit", value: "Semua jenis kulit" },
      { label: "Kandungan Utama", value: "Niacinamide 10%, Zinc PCA 1%" },
      { label: "Masa Simpan", value: "24 bulan setelah dibuka" },
    ],
    images: [
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=700&q=80",
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Dinda P.", rating: 5, comment: "Pori-pori kelihatan lebih kecil setelah 2 minggu pakai. Teksturnya enak, gak lengket." },
      { reviewerName: "Rina S.", rating: 4, comment: "Bagus buat kulit berminyak, cuma agak lama sampainya." },
    ],
  },
  {
    name: "Sunscreen Gel SPF 50 PA++++ 40ml",
    categorySlug: "cleanser-sunscreen",
    platformSlug: "shopee",
    brandSlug: "glow-naturals",
    price: 49000,
    compareAtPrice: 75000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Sunscreen gel dengan SPF 50 PA++++ untuk perlindungan maksimal dari sinar UVA/UVB. Formula ringan tanpa white cast, cepat menyerap, cocok dipakai harian di bawah makeup atau sendirian.",
    highlights: [
      "SPF 50 PA++++, perlindungan UV maksimal",
      "Tanpa white cast, aman untuk semua warna kulit",
      "Tekstur gel ringan, tidak lengket",
    ],
    specifications: [
      { label: "Volume", value: "40ml" },
      { label: "SPF", value: "50 PA++++" },
      { label: "Tekstur", value: "Gel" },
      { label: "Cocok Untuk", value: "Semua jenis kulit" },
    ],
    images: [
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=700&q=80",
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Wulan A.", rating: 5, comment: "Ga bikin kusam, ga ada white cast sama sekali. Repurchase!" },
      { reviewerName: "Hana P.", rating: 4, comment: "Enak dipakai sehari-hari, cuma agak boros pemakaiannya." },
    ],
  },
  {
    name: "Facial Wash Gentle Cleanser 100ml",
    categorySlug: "cleanser-sunscreen",
    platformSlug: "tiktok-shop",
    brandSlug: "glow-naturals",
    price: 32000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Sabun cuci muka dengan formula lembut rendah busa, membersihkan kotoran dan sisa makeup tanpa membuat kulit kering atau tertarik. Cocok dipakai pagi dan malam untuk pemakaian jangka panjang.",
    highlights: [
      "Formula lembut, tidak membuat kulit kering",
      "Rendah busa, aman untuk kulit sensitif",
      "Membantu menjaga kelembapan alami kulit",
    ],
    specifications: [
      { label: "Volume", value: "100ml" },
      { label: "pH", value: "5.5 (Balanced)" },
      { label: "Cocok Untuk", value: "Kulit sensitif & normal" },
    ],
    images: ["https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&q=80"],
    reviews: [
      { reviewerName: "Sri M.", rating: 5, comment: "Muka jadi ga kering kayak sabun cuci muka lain, enak dipakai tiap hari." },
    ],
  },
  {
    name: "Roti Sourdough Artisan 500g",
    categorySlug: "roti",
    platformSlug: "shopee",
    brandSlug: "artisan-bakery",
    price: 45000,
    compareAtPrice: 60000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Roti sourdough dibuat dengan fermentasi alami selama 24 jam, menghasilkan kulit renyah dan tekstur dalam yang lembut dengan rasa sedikit asam khas sourdough. Dipanggang segar setiap hari.",
    highlights: [
      "Fermentasi alami 24 jam tanpa ragi instan",
      "Kulit renyah, tekstur dalam lembut dan berongga",
      "Tanpa bahan pengawet",
    ],
    specifications: [
      { label: "Berat", value: "500 gram" },
      { label: "Bahan Utama", value: "Tepung terigu, ragi alami, garam" },
      { label: "Masa Simpan", value: "3 hari suhu ruang" },
    ],
    images: ["https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=700&q=80"],
    reviews: [
      { reviewerName: "Budi S.", rating: 5, comment: "Kulitnya krispi banget, dalemnya lembut. Enak buat sarapan." },
    ],
  },
  {
    name: "Croissant Butter Klasik (isi 4)",
    categorySlug: "pastry-kue",
    platformSlug: "tiktok-shop",
    brandSlug: "artisan-bakery",
    price: 55000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab794f4afe5a?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Croissant dengan lapisan mentega Eropa yang dilipat berkali-kali sehingga menghasilkan tekstur berlapis, renyah di luar dan lembut di dalam. Dipanggang segar setiap pagi.",
    highlights: [
      "Mentega Eropa kualitas premium",
      "Lapisan berlapis khas croissant Prancis",
      "Dipanggang segar setiap hari",
    ],
    specifications: [
      { label: "Isi", value: "4 pieces" },
      { label: "Bahan Utama", value: "Tepung terigu, mentega Eropa, ragi" },
    ],
    images: ["https://images.unsplash.com/photo-1555507036-ab794f4afe5a?w=700&q=80"],
    reviews: [
      { reviewerName: "Sinta W.", rating: 5, comment: "Butter-nya berasa banget, renyah di luar lembut di dalam." },
    ],
  },
  {
    name: "Cookies Coklat Chip Premium (isi 6)",
    categorySlug: "pastry-kue",
    platformSlug: "shopee",
    brandSlug: "artisan-bakery",
    price: 38000,
    compareAtPrice: 50000,
    badge: "Diskon",
    imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Cookies dengan potongan choco chip melimpah, bagian luar renyah dan bagian tengah tetap lembut (chewy). Dipanggang dalam batch kecil supaya kualitas tetap terjaga.",
    highlights: [
      "Choco chip melimpah di setiap gigitan",
      "Tekstur chewy di tengah, renyah di pinggir",
      "Dipanggang dalam batch kecil setiap hari",
    ],
    specifications: [
      { label: "Isi", value: "6 pieces" },
      { label: "Bahan Utama", value: "Tepung terigu, mentega, choco chip" },
    ],
    images: ["https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=700&q=80"],
    reviews: [
      { reviewerName: "Rian A.", rating: 5, comment: "Choco chip-nya banyak banget, teksturnya pas, ga terlalu keras." },
    ],
  },
  {
    name: "Roti Gandum Utuh 400g",
    categorySlug: "roti",
    platformSlug: "tiktok-shop",
    brandSlug: "artisan-bakery",
    price: 40000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Roti gandum utuh dengan serat tinggi, cocok untuk sarapan sehat atau teman diet. Tekstur padat dengan rasa gandum yang khas, tanpa pemanis buatan.",
    highlights: [
      "Serat tinggi dari gandum utuh",
      "Tanpa pemanis buatan",
      "Cocok untuk sarapan sehat",
    ],
    specifications: [
      { label: "Berat", value: "400 gram" },
      { label: "Bahan Utama", value: "Tepung gandum utuh, ragi alami" },
    ],
    images: ["https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=700&q=80"],
    reviews: [
      { reviewerName: "Maya P.", rating: 4, comment: "Enak buat diet, kenyang lebih lama dibanding roti putih biasa." },
    ],
  },
];

async function main() {
  const org = await prisma.organization.upsert({
    where: { id: "demo-org" },
    create: { id: "demo-org", name: "Demo Store" },
    update: { name: "Demo Store" },
  });
  const organizationId = org.id;

  await prisma.domain.upsert({
    where: { hostname: "localhost" },
    create: { hostname: "localhost", organizationId },
    update: { organizationId },
  });
  await prisma.domain.upsert({
    where: { hostname: "localhost:3000" },
    create: { hostname: "localhost:3000", organizationId },
    update: { organizationId },
  });

  await prisma.siteSetting.upsert({
    where: { organizationId },
    create: {
      organizationId,
      siteName: "Affiliate App",
      tagline: "Kurasi Belanja Harian",
      heroDescription:
        "Produk pilihan dari Shopee & TikTok Shop, dikurasi supaya kamu nggak perlu scroll lama-lama.",
      footerDescription:
        "Halaman ini berisi tautan affiliate ke Shopee dan TikTok Shop. Jika kamu membeli produk melalui tautan di halaman ini, kami bisa mendapatkan komisi tanpa biaya tambahan untukmu. Harga dan ketersediaan produk mengikuti data terbaru di masing-masing marketplace.",
    },
    update: {},
  });

  for (const platform of platforms) {
    await prisma.platform.upsert({
      where: { organizationId_slug: { organizationId, slug: platform.slug } },
      create: { ...platform, organizationId },
      update: platform,
    });
  }

  for (const [index, menu] of MENU_DEFINITIONS.entries()) {
    await prisma.privilege.upsert({
      where: { key: menu.key },
      create: { key: menu.key, label: menu.label, sortOrder: index },
      update: { label: menu.label },
    });
  }
  const allPrivileges = await prisma.privilege.findMany();
  const adminPrivileges = allPrivileges.filter((p) => ADMIN_ROLE_PRIVILEGE_KEYS.includes(p.key));

  const superAdminRole = await prisma.role.upsert({
    where: { organizationId_slug: { organizationId, slug: "super-admin" } },
    create: {
      organizationId,
      name: "Super Admin",
      slug: "super-admin",
      description: "Akses penuh ke seluruh menu CMS.",
      sortOrder: 0,
      privileges: { create: allPrivileges.map((p) => ({ privilegeId: p.id })) },
    },
    update: {},
  });

  const adminRole = await prisma.role.upsert({
    where: { organizationId_slug: { organizationId, slug: "admin" } },
    create: {
      organizationId,
      name: "Admin",
      slug: "admin",
      description: "Kelola katalog produk, tanpa akses Pengguna/Role/Privilege.",
      sortOrder: 1,
      privileges: { create: adminPrivileges.map((p) => ({ privilegeId: p.id })) },
    },
    update: {},
  });

  // Role bawaan yang sudah ada tidak ikut ter-update lewat `create` di atas, jadi
  // privilege baru (mis. saat menu baru ditambahkan) disambungkan di sini.
  // `skipDuplicates` membuat langkah ini aman dijalankan berulang, dan privilege
  // tambahan yang diberikan manual lewat CMS tidak ikut terhapus.
  await prisma.rolePrivilege.createMany({
    data: allPrivileges.map((p) => ({ roleId: superAdminRole.id, privilegeId: p.id })),
    skipDuplicates: true,
  });
  await prisma.rolePrivilege.createMany({
    data: adminPrivileges.map((p) => ({ roleId: adminRole.id, privilegeId: p.id })),
    skipDuplicates: true,
  });

  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? "admin@affiliate-app.local").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? process.env.ADMIN_PASSWORD ?? "admin123";
  const adminName = process.env.SEED_ADMIN_NAME ?? "Super Admin";

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    create: {
      organizationId,
      name: adminName,
      email: adminEmail,
      roleId: superAdminRole.id,
      passwordHash: await bcrypt.hash(adminPassword, 10),
    },
    update: {},
  });

  const platformEmail = (process.env.SEED_PLATFORM_EMAIL ?? "platform@affiliate-app.local").toLowerCase();
  const platformPassword = process.env.SEED_PLATFORM_PASSWORD ?? "platform123";
  const platformName = process.env.SEED_PLATFORM_NAME ?? "Platform Owner";

  await prisma.platformAdmin.upsert({
    where: { email: platformEmail },
    create: {
      name: platformName,
      email: platformEmail,
      passwordHash: await bcrypt.hash(platformPassword, 10),
    },
    update: {},
  });

  for (const { categories, ...brand } of brands) {
    const savedBrand = await prisma.brand.upsert({
      where: { organizationId_slug: { organizationId, slug: brand.slug } },
      create: { ...brand, organizationId },
      update: {
        name: brand.name,
        logoUrl: brand.logoUrl,
        themeKey: brand.themeKey,
        sortOrder: brand.sortOrder,
      },
    });

    for (const category of categories) {
      await prisma.category.upsert({
        where: { brandId_slug: { brandId: savedBrand.id, slug: category.slug } },
        create: { ...category, organizationId, brandId: savedBrand.id },
        update: {
          name: category.name,
          detailTemplate: category.detailTemplate,
          themeKey: category.themeKey,
          sortOrder: category.sortOrder,
        },
      });
    }
  }

  for (const [index, product] of products.entries()) {
    const brand = await prisma.brand.findFirstOrThrow({
      where: { organizationId, slug: product.brandSlug },
    });
    const category = await prisma.category.findFirstOrThrow({
      where: { brandId: brand.id, slug: product.categorySlug },
    });
    const slug = slugify(product.name);
    const dominantColor = await getDominantColor(product.imageUrl);

    const extraPlatforms =
      (product as { extraPlatforms?: { slug: string; affiliateUrl: string }[] }).extraPlatforms ?? [];
    const platformEntries = [{ slug: product.platformSlug, affiliateUrl: product.affiliateUrl }, ...extraPlatforms];
    const platformLinks = await Promise.all(
      platformEntries.map(async (entry, linkIndex) => {
        const platform = await prisma.platform.findFirstOrThrow({
          where: { organizationId, slug: entry.slug },
        });
        return { platformId: platform.id, affiliateUrl: entry.affiliateUrl, sortOrder: linkIndex };
      })
    );

    const sharedData = {
      organizationId,
      name: product.name,
      categoryId: category.id,
      brandId: brand.id,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      badge: product.badge,
      imageUrl: product.imageUrl,
      dominantColor,
      description: product.description,
      highlights: product.highlights,
      specifications: product.specifications,
      sortOrder: index,
    };

    await prisma.product.upsert({
      where: { organizationId_slug: { organizationId, slug } },
      create: {
        ...sharedData,
        slug,
        images: { create: product.images.map((url, imgIndex) => ({ url, sortOrder: imgIndex })) },
        reviews: {
          create: product.reviews.map((review, reviewIndex) => ({ ...review, sortOrder: reviewIndex })),
        },
        platformLinks: { create: platformLinks },
      },
      update: {
        ...sharedData,
        images: {
          deleteMany: {},
          create: product.images.map((url, imgIndex) => ({ url, sortOrder: imgIndex })),
        },
        reviews: {
          deleteMany: {},
          create: product.reviews.map((review, reviewIndex) => ({ ...review, sortOrder: reviewIndex })),
        },
        platformLinks: {
          deleteMany: {},
          create: platformLinks,
        },
      },
    });
  }

  const glowNaturals = await prisma.brand.findFirst({ where: { organizationId, slug: "glow-naturals" } });
  if (glowNaturals) {
    const brandProducts = await prisma.product.findMany({
      where: { brandId: glowNaturals.id },
      orderBy: { sortOrder: "asc" },
      select: { id: true },
    });

    await prisma.brand.update({
      where: { id: glowNaturals.id },
      data: {
        blocks: [
          {
            id: "blk_hero",
            type: "hero",
            data: {
              heading: "Glow Naturals",
              subheading: "Perawatan kulit berbahan alami untuk kulit sehat dan bercahaya setiap hari.",
              ctaLabel: "Belanja Sekarang",
              ctaHref: "/merk/glow-naturals",
              accentColor: null,
              productIds: brandProducts.map((p) => p.id),
            },
          },
          {
            id: "blk_story",
            type: "story",
            data: {
              heading: "Cerita Kami",
              body: "Glow Naturals lahir dari keinginan menghadirkan skincare yang efektif tanpa bahan berbahaya. Setiap produk diformulasikan dengan bahan aktif teruji, bebas paraben, dan aman untuk kulit sensitif.",
              imageUrl: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=900&q=80",
              imagePosition: "left",
            },
          },
          {
            id: "blk_featured",
            type: "featuredProducts",
            data: {
              heading: "Produk Unggulan",
              subheading: "Pilihan favorit pelanggan Glow Naturals",
              productIds: brandProducts.map((p) => p.id),
            },
          },
          {
            id: "blk_all",
            type: "allProducts",
            data: { heading: "Semua Produk Glow Naturals", subheading: "Jelajahi seluruh koleksi kami" },
          },
          {
            id: "blk_gallery",
            type: "gallery",
            data: {
              heading: "Galeri",
              images: [
                "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=700&q=80",
                "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&q=80",
                "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=700&q=80",
              ],
            },
          },
          {
            id: "blk_testimonial",
            type: "testimonial",
            data: {
              heading: "Kata Mereka",
              items: [
                { name: "Wulan A.", quote: "Kulit jadi lebih cerah dan gak kusam lagi setelah rutin pakai.", rating: 5 },
                { name: "Sri M.", quote: "Facial wash-nya lembut banget, cocok buat kulit sensitif.", rating: 5 },
              ],
            },
          },
          {
            id: "blk_cta",
            type: "cta",
            data: {
              heading: "Mulai Rutinitas Glow-mu Hari Ini",
              subheading: "Dapatkan kulit sehat bercahaya dengan produk pilihan Glow Naturals.",
              buttonLabel: "Lihat Semua Produk",
              buttonHref: "/merk/glow-naturals",
            },
          },
        ],
      },
    });
  }

  const artisanBakery = await prisma.brand.findFirst({ where: { organizationId, slug: "artisan-bakery" } });
  if (artisanBakery) {
    const bakeryProducts = await prisma.product.findMany({
      where: { brandId: artisanBakery.id },
      orderBy: { sortOrder: "asc" },
      select: { id: true },
    });

    await prisma.brand.update({
      where: { id: artisanBakery.id },
      data: {
        blocks: [
          {
            id: "bk_hero",
            type: "hero",
            data: {
              heading: "Artisan Bakery Co",
              subheading: "Roti dan pastry dipanggang segar setiap hari dari bahan-bahan pilihan tanpa pengawet.",
              ctaLabel: "Pesan Sekarang",
              ctaHref: "/merk/artisan-bakery",
              accentColor: null,
              productIds: bakeryProducts.map((p) => p.id),
            },
          },
          {
            id: "bk_story",
            type: "story",
            data: {
              heading: "Tentang Kami",
              body: "Dari perpaduan tepung pilihan dan fermentasi alami, lahir roti dan pastry yang dipanggang segar setiap pagi. Kami percaya kualitas datang dari bahan yang jujur dan proses yang tidak terburu-buru.",
              imageUrl: "",
              imagePosition: "left",
            },
          },
          {
            id: "bk_gallery",
            type: "gallery",
            data: {
              heading: "Dari Dapur Kami",
              images: [
                "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=700&q=80",
                "https://images.unsplash.com/photo-1555507036-ab794f4afe5a?w=700&q=80",
                "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=700&q=80",
                "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=700&q=80",
              ],
            },
          },
          {
            id: "bk_ingredients",
            type: "ingredients",
            data: {
              heading: "Bagaimana Roti Kami Dibuat",
              items: [
                { name: "Tepung Terigu Protein Tinggi", description: "Menghasilkan tekstur roti yang lembut dan mengembang sempurna.", imageUrl: "" },
                { name: "Ragi Alami (Sourdough Starter)", description: "Difermentasi lebih dari 24 jam untuk rasa dan aroma khas.", imageUrl: "" },
                { name: "Mentega Eropa", description: "Memberi rasa gurih dan lapisan renyah pada pastry.", imageUrl: "" },
                { name: "Madu Murni", description: "Pemanis alami tanpa gula rafinasi tambahan.", imageUrl: "" },
              ],
            },
          },
          {
            id: "bk_featured",
            type: "featuredProducts",
            data: {
              heading: "Favorit Pelanggan",
              subheading: "Produk paling banyak dipesan minggu ini",
              productIds: bakeryProducts.map((p) => p.id),
            },
          },
          {
            id: "bk_chef1",
            type: "profileSpotlight",
            data: {
              name: "Dapur yang Menjaga Setiap Detail",
              role: "Proses Pembuatan",
              body: "Setiap adonan diuleni dan difermentasi dengan waktu yang cukup — tidak dipercepat — supaya rasa dan tekstur yang dihasilkan konsisten setiap hari.",
              imageUrl: "https://images.unsplash.com/photo-1486427944299-d1955d23e34d?w=900&q=80",
              badgeLabel: "Dipanggang Segar",
              ctaLabel: "Pesan Sekarang",
              ctaHref: "/merk/artisan-bakery",
              imagePosition: "left",
            },
          },
          {
            id: "bk_chef2",
            type: "profileSpotlight",
            data: {
              name: "Bahan Jujur, Tanpa Jalan Pintas",
              role: "Filosofi Kami",
              body: "Tidak ada pengawet, tidak ada pemanis buatan. Kami memilih bahan berkualitas dan membiarkan waktu bekerja untuk menghasilkan rasa terbaik.",
              imageUrl: "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=900&q=80",
              badgeLabel: "Tanpa Pengawet",
              ctaLabel: "Lihat Koleksi",
              ctaHref: "/merk/artisan-bakery",
              imagePosition: "right",
            },
          },
          {
            id: "bk_testimonial",
            type: "testimonial",
            data: {
              heading: "Kata Pelanggan Kami",
              items: [
                { name: "Chris W.", quote: "Sourdough-nya juara, kulitnya krispi banget dan tahan lama.", rating: 5 },
                { name: "Thomas H.", quote: "Croissant-nya se-enak yang di kafe langganan saya, malah lebih murah.", rating: 5 },
              ],
            },
          },
          {
            id: "bk_cta",
            type: "cta",
            data: {
              heading: "Lapar? Pesan Roti Favoritmu Sekarang",
              subheading: "Dipanggang segar setiap hari, dikirim langsung ke rumahmu.",
              buttonLabel: "Belanja Sekarang",
              buttonHref: "/merk/artisan-bakery",
            },
          },
        ],
      },
    });
  }

  console.log(`Seed selesai. Admin login: ${adminEmail} / ${adminPassword}`);
  console.log(`Platform admin login: ${platformEmail} / ${platformPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
