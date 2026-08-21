import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { MENU_DEFINITIONS } from "../src/lib/menus";
import { slugify } from "../src/lib/slugify";

const prisma = new PrismaClient();

const ADMIN_ROLE_PRIVILEGE_KEYS = [
  "dashboard",
  "analytics",
  "products",
  "categories",
  "platforms",
  "settings",
];

const platforms = [
  { name: "Shopee", slug: "shopee", color: "orange", sortOrder: 0 },
  { name: "TikTok Shop", slug: "tiktok-shop", color: "black", sortOrder: 1 },
];

const categories = [
  { name: "Skincare", slug: "skincare", detailTemplate: "standard", themeKey: "blush-soft", sortOrder: 0 },
  { name: "Elektronik", slug: "elektronik", detailTemplate: "spec", themeKey: "midnight-tech", sortOrder: 1 },
  { name: "Fashion", slug: "fashion", detailTemplate: "visual", themeKey: "citrus-bold", sortOrder: 2 },
  { name: "Rumah Tangga", slug: "rumah-tangga", detailTemplate: "standard", themeKey: "fresh-green", sortOrder: 3 },
  { name: "Olahraga & Outdoor", slug: "olahraga-outdoor", detailTemplate: "visual", themeKey: "citrus-bold", sortOrder: 4 },
  { name: "Ibu & Bayi", slug: "ibu-bayi", detailTemplate: "standard", themeKey: "blush-soft", sortOrder: 5 },
  { name: "Otomotif", slug: "otomotif", detailTemplate: "spec", themeKey: "midnight-tech", sortOrder: 6 },
];

const products = [
  {
    name: "Serum Niacinamide 10% + Zinc 30ml",
    categorySlug: "skincare",
    platformSlug: "shopee",
    price: 39000,
    compareAtPrice: 65000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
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
    name: "Wireless Earbuds TWS Bluetooth 5.3",
    categorySlug: "elektronik",
    platformSlug: "tiktok-shop",
    price: 89000,
    compareAtPrice: 199000,
    badge: "Diskon",
    imageUrl: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Earbuds TWS dengan Bluetooth 5.3 untuk koneksi lebih stabil dan hemat daya. Dilengkapi noise cancellation saat panggilan, kontrol sentuh, dan charging case ringkas yang muat di saku.",
    highlights: [
      "Koneksi stabil sampai jarak 10 meter",
      "Baterai tahan hingga 6 jam pemakaian terus-menerus",
      "Charging case menambah total 24 jam pemakaian",
    ],
    specifications: [
      { label: "Versi Bluetooth", value: "5.3" },
      { label: "Daya Tahan Baterai", value: "6 jam (+18 jam via case)" },
      { label: "Waktu Pengisian", value: "1.5 jam full charge" },
      { label: "Ketahanan Air", value: "IPX4" },
    ],
    images: [
      "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=700&q=80",
      "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Bagas A.", rating: 5, comment: "Suaranya jernih buat harga segini, bass-nya juga lumayan." },
      { reviewerName: "Nadya K.", rating: 4, comment: "Koneksinya stabil, cuma case-nya agak besar." },
    ],
  },
  {
    name: "Kaos Oversized Unisex Cotton 24s",
    categorySlug: "fashion",
    platformSlug: "shopee",
    price: 45000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Kaos oversized berbahan cotton combed 24s yang adem dan tidak mudah melar. Potongan unisex, cocok untuk gaya kasual sehari-hari maupun dipadukan untuk streetwear look.",
    highlights: [
      "Bahan cotton combed 24s, adem dan menyerap keringat",
      "Potongan oversized, nyaman untuk segala aktivitas",
      "Jahitan rapi, tidak mudah melar setelah dicuci",
    ],
    specifications: [
      { label: "Bahan", value: "Cotton Combed 24s" },
      { label: "Ukuran Tersedia", value: "M, L, XL, XXL" },
      { label: "Model", value: "Oversized Unisex" },
    ],
    images: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=700&q=80",
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Fajar R.", rating: 5, comment: "Bahannya tebal, gak nerawang. Ukuran pas sesuai chart." },
      { reviewerName: "Melisa T.", rating: 5, comment: "Suka banget potongannya, dipakai buat jalan santai enak." },
    ],
  },
  {
    name: "Botol Minum Lipat Silikon 500ml",
    categorySlug: "rumah-tangga",
    platformSlug: "tiktok-shop",
    price: 25000,
    compareAtPrice: 40000,
    badge: "Baru",
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Botol minum silikon food-grade yang bisa dilipat untuk menghemat ruang saat tidak dipakai. Praktis dibawa traveling, olahraga, atau kegiatan luar ruangan lainnya.",
    highlights: [
      "Silikon food-grade, aman dan bebas BPA",
      "Bisa dilipat, hemat ruang di tas",
      "Ringan, cocok dibawa saat olahraga atau traveling",
    ],
    specifications: [
      { label: "Kapasitas", value: "500ml" },
      { label: "Material", value: "Silikon Food-Grade" },
      { label: "Berat", value: "90 gram" },
    ],
    images: ["https://images.unsplash.com/photo-1523362628745-0c100150b504?w=700&q=80"],
    reviews: [
      { reviewerName: "Yusuf H.", rating: 4, comment: "Praktis banget buat dibawa naik gunung, ringan dan gak makan tempat." },
    ],
  },
  {
    name: "Power Bank 10000mAh Fast Charging",
    categorySlug: "elektronik",
    platformSlug: "shopee",
    price: 129000,
    compareAtPrice: 189000,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Power bank 10000mAh dengan dukungan fast charging 18W, cukup untuk mengisi daya smartphone hingga 2 kali penuh. Bodi ringkas dengan indikator LED untuk memantau sisa daya.",
    highlights: [
      "Fast charging 18W, mengisi lebih cepat",
      "Kapasitas 10000mAh, cukup untuk 2x full charge",
      "Bodi ringkas dan ringan untuk dibawa bepergian",
    ],
    specifications: [
      { label: "Kapasitas", value: "10000mAh" },
      { label: "Daya Output", value: "18W Fast Charging" },
      { label: "Port", value: "USB-A x2, USB-C x1" },
      { label: "Berat", value: "210 gram" },
    ],
    images: [
      "https://images.unsplash.com/photo-1618410320928-25228d811631?w=700&q=80",
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Andra W.", rating: 5, comment: "Ngecas cepet, bodinya juga gak berat buat dibawa kerja." },
    ],
  },
  {
    name: "Sepatu Sneakers Running Ringan",
    categorySlug: "fashion",
    platformSlug: "tiktok-shop",
    price: 159000,
    compareAtPrice: 259000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Sepatu sneakers running dengan bahan mesh breathable dan sol empuk yang meredam benturan. Ringan dipakai untuk lari, jalan kaki, atau aktivitas kasual sehari-hari.",
    highlights: [
      "Bahan mesh breathable, kaki tetap adem",
      "Sol empuk meredam benturan saat lari",
      "Desain ringan, nyaman dipakai seharian",
    ],
    specifications: [
      { label: "Bahan Upper", value: "Mesh Breathable" },
      { label: "Ukuran Tersedia", value: "39-44" },
      { label: "Berat Sepasang", value: "±480 gram" },
    ],
    images: [
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=700&q=80",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Doni P.", rating: 5, comment: "Empuk banget buat lari pagi, ukurannya juga pas." },
      { reviewerName: "Citra L.", rating: 4, comment: "Modelnya kece, tapi warnanya sedikit beda dari foto." },
    ],
  },
  {
    name: "Sunscreen Gel SPF 50 PA++++ 40ml",
    categorySlug: "skincare",
    platformSlug: "shopee",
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
    categorySlug: "skincare",
    platformSlug: "tiktok-shop",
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
    name: "Smartwatch Fitness Tracker Layar AMOLED",
    categorySlug: "elektronik",
    platformSlug: "shopee",
    price: 199000,
    compareAtPrice: 349000,
    badge: "Diskon",
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Smartwatch dengan layar AMOLED yang tajam, dilengkapi fitur pelacak detak jantung, kadar oksigen, dan aktivitas olahraga. Baterai tahan lama dan tahan cipratan air untuk pemakaian sehari-hari.",
    highlights: [
      "Layar AMOLED terang dan jernih",
      "Pelacak detak jantung & SpO2 real-time",
      "Baterai tahan hingga 7 hari pemakaian normal",
    ],
    specifications: [
      { label: "Layar", value: "1.43\" AMOLED" },
      { label: "Ketahanan Baterai", value: "±7 hari" },
      { label: "Ketahanan Air", value: "IP68" },
      { label: "Konektivitas", value: "Bluetooth 5.0" },
    ],
    images: [
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=700&q=80",
      "https://images.unsplash.com/photo-1544117519-31a4b719223d?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Rangga S.", rating: 5, comment: "Layarnya jernih banget buat harga segini, fitur olahraganya lengkap." },
      { reviewerName: "Fitri N.", rating: 4, comment: "Baterainya awet, cuma aplikasi pendampingnya kadang lag." },
    ],
  },
  {
    name: "Tas Selempang Kanvas Unisex",
    categorySlug: "fashion",
    platformSlug: "tiktok-shop",
    price: 69000,
    compareAtPrice: 99000,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Tas selempang berbahan kanvas tebal dengan banyak kompartemen, cukup untuk dompet, HP, dan botol minum. Desain simpel cocok dipakai harian maupun jalan-jalan.",
    highlights: [
      "Bahan kanvas tebal, awet dan tidak mudah sobek",
      "Banyak kompartemen, muat barang bawaan harian",
      "Tali adjustable, nyaman dipakai selempang",
    ],
    specifications: [
      { label: "Bahan", value: "Kanvas Tebal" },
      { label: "Dimensi", value: "25 x 8 x 20 cm" },
      { label: "Model", value: "Selempang Unisex" },
    ],
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&q=80",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Bima K.", rating: 5, comment: "Muat banyak barang, bahannya juga tebal ga murahan." },
    ],
  },
  {
    name: "Rak Serbaguna Lipat 3 Susun",
    categorySlug: "rumah-tangga",
    platformSlug: "shopee",
    price: 89000,
    compareAtPrice: 135000,
    badge: "Baru",
    imageUrl: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Rak serbaguna 3 susun yang bisa dilipat untuk menghemat ruang penyimpanan. Cocok untuk dapur, kamar, atau kamar mandi — praktis dipindah dan dirakit tanpa alat tambahan.",
    highlights: [
      "Bisa dilipat, hemat tempat saat tidak dipakai",
      "3 susun, muat banyak barang",
      "Rakit tanpa alat tambahan",
    ],
    specifications: [
      { label: "Jumlah Susun", value: "3 tingkat" },
      { label: "Material", value: "Besi + Plastik ABS" },
      { label: "Dimensi", value: "40 x 29 x 66 cm" },
    ],
    images: ["https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=700&q=80"],
    reviews: [
      { reviewerName: "Indra T.", rating: 4, comment: "Kokoh dan gampang dirakit, cocok buat dapur kecil." },
      { reviewerName: "Lestari W.", rating: 5, comment: "Praktis bisa dilipat kalau lagi ga dipakai." },
    ],
  },
  {
    name: "Set Alat Masak Anti Lengket 5pcs",
    categorySlug: "rumah-tangga",
    platformSlug: "tiktok-shop",
    price: 149000,
    compareAtPrice: 219000,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Set 5 alat masak dengan lapisan anti lengket berkualitas, tahan panas, dan mudah dibersihkan. Cukup untuk kebutuhan memasak sehari-hari mulai dari menggoreng hingga menumis.",
    highlights: [
      "Lapisan anti lengket, hemat minyak",
      "Gagang tahan panas, aman digenggam",
      "Mudah dibersihkan, tidak mudah gosong",
    ],
    specifications: [
      { label: "Isi Set", value: "5 pieces" },
      { label: "Material", value: "Aluminium + Coating Anti Lengket" },
      { label: "Kompatibel", value: "Kompor gas & listrik" },
    ],
    images: [
      "https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=700&q=80",
      "https://images.unsplash.com/photo-1585515320310-259814833e62?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Nurul H.", rating: 5, comment: "Anti lengketnya beneran awet, udah 2 bulan masih mulus." },
    ],
  },
  {
    name: "Matras Yoga Anti Slip 8mm",
    categorySlug: "olahraga-outdoor",
    platformSlug: "shopee",
    price: 55000,
    compareAtPrice: 89000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Matras yoga dengan ketebalan 8mm yang empuk untuk melindungi sendi, permukaan anti slip untuk pegangan lebih aman saat olahraga. Ringan dan mudah digulung untuk dibawa ke mana saja.",
    highlights: [
      "Permukaan anti slip, aman untuk pose menantang",
      "Ketebalan 8mm, nyaman untuk lutut dan siku",
      "Ringan dan mudah digulung, praktis dibawa",
    ],
    specifications: [
      { label: "Ketebalan", value: "8mm" },
      { label: "Dimensi", value: "183 x 61 cm" },
      { label: "Material", value: "NBR Foam" },
      { label: "Berat", value: "±650 gram" },
    ],
    images: [
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=700&q=80",
      "https://images.unsplash.com/photo-1591291621164-2c6367723315?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Ayu D.", rating: 5, comment: "Empuk tapi tetep stabil, ga licin walau lagi keringetan." },
      { reviewerName: "Tania R.", rating: 5, comment: "Worth it banget, tebal dan warnanya bagus." },
    ],
  },
  {
    name: "Resistance Band Set 5 Level",
    categorySlug: "olahraga-outdoor",
    platformSlug: "tiktok-shop",
    price: 39000,
    compareAtPrice: 65000,
    badge: "Diskon",
    imageUrl: "https://images.unsplash.com/photo-1598289431512-b97b0917affc?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Set resistance band dengan 5 level ketahanan berbeda untuk latihan kekuatan otot di rumah. Cocok untuk pemanasan, latihan rehabilitasi, hingga home workout harian.",
    highlights: [
      "5 level resistensi, sesuaikan dengan kemampuan",
      "Ringkas, bisa dibawa latihan di mana saja",
      "Cocok untuk pemula hingga tingkat lanjut",
    ],
    specifications: [
      { label: "Isi Set", value: "5 band (level berbeda)" },
      { label: "Material", value: "Karet Lateks" },
      { label: "Kemasan", value: "Pouch travel-friendly" },
    ],
    images: ["https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=700&q=80"],
    reviews: [
      { reviewerName: "Reza F.", rating: 4, comment: "Bahannya kuat, enak buat latihan kaki dan bahu di rumah." },
    ],
  },
  {
    name: "Tas Ransel Hiking Waterproof 40L",
    categorySlug: "olahraga-outdoor",
    platformSlug: "shopee",
    price: 179000,
    compareAtPrice: 279000,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1501554728187-ce583db33af7?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Tas ransel hiking berkapasitas 40L dengan bahan waterproof, dilengkapi banyak kompartemen dan rain cover. Cocok untuk pendakian, camping, atau traveling jangka panjang.",
    highlights: [
      "Bahan waterproof, aman dari hujan",
      "Kapasitas 40L, muat perlengkapan hiking lengkap",
      "Dilengkapi rain cover dan banyak kompartemen",
    ],
    specifications: [
      { label: "Kapasitas", value: "40 Liter" },
      { label: "Material", value: "Nylon Waterproof" },
      { label: "Berat Kosong", value: "±1.2 kg" },
    ],
    images: [
      "https://images.unsplash.com/photo-1622260614153-03223fb72052?w=700&q=80",
      "https://images.unsplash.com/photo-1533692328991-08159ff19fca?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Yoga P.", rating: 5, comment: "Dipakai naik gunung 3 hari 2 malam, muat semua perlengkapan." },
      { reviewerName: "Dewi S.", rating: 4, comment: "Kuat dan nyaman di punggung, cuma resletingnya agak kecil." },
    ],
  },
  {
    name: "Baby Carrier Ergonomis Multifungsi",
    categorySlug: "ibu-bayi",
    platformSlug: "tiktok-shop",
    price: 129000,
    compareAtPrice: 199000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Gendongan bayi ergonomis dengan penyangga punggung dan pinggang untuk mengurangi pegal saat menggendong lama. Bisa dipakai dalam beberapa posisi sesuai usia bayi.",
    highlights: [
      "Desain ergonomis, mengurangi pegal di punggung",
      "Bisa dipakai beberapa posisi gendong",
      "Bahan breathable, nyaman untuk bayi",
    ],
    specifications: [
      { label: "Berat Bayi Direkomendasikan", value: "3.5 - 15 kg" },
      { label: "Material", value: "Katun Breathable" },
      { label: "Posisi Gendong", value: "Depan, Samping, Belakang" },
    ],
    images: [
      "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=700&q=80",
      "https://images.unsplash.com/photo-1519452575417-564c1401ecc0?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Ratna I.", rating: 5, comment: "Punggung ga pegel lagi walau gendong lama, anak juga nyaman." },
    ],
  },
  {
    name: "Botol Susu Bayi Anti Kolik Set 2pcs",
    categorySlug: "ibu-bayi",
    platformSlug: "shopee",
    price: 65000,
    compareAtPrice: 95000,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1607435097405-db48f377bff6?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Set 2 botol susu dengan sistem anti kolik yang membantu mengurangi udara masuk saat bayi menyusu, sehingga mengurangi risiko kembung dan rewel setelah minum.",
    highlights: [
      "Sistem anti kolik, kurangi risiko kembung",
      "Material BPA-free, aman untuk bayi",
      "Dot silikon lembut menyerupai puting asli",
    ],
    specifications: [
      { label: "Isi Set", value: "2 botol @150ml" },
      { label: "Material", value: "PP BPA-Free" },
      { label: "Usia", value: "0-6 bulan" },
    ],
    images: ["https://images.unsplash.com/photo-1600091166971-7f9faad6c1e2?w=700&q=80"],
    reviews: [
      { reviewerName: "Melati A.", rating: 5, comment: "Bayi jadi jarang gumoh setelah pakai botol ini." },
      { reviewerName: "Siti R.", rating: 4, comment: "Bagus, cuma dotnya agak keras di awal pemakaian." },
    ],
  },
  {
    name: "Vacuum Cleaner Mobil Mini Portable",
    categorySlug: "otomotif",
    platformSlug: "tiktok-shop",
    price: 79000,
    compareAtPrice: 125000,
    badge: "Diskon",
    imageUrl: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    description:
      "Vacuum cleaner mini portable dengan daya hisap kuat untuk membersihkan debu dan remah-remah di interior mobil. Ringan, dilengkapi kabel panjang dan beberapa nozzle tambahan.",
    highlights: [
      "Daya hisap kuat untuk debu dan remah",
      "Bodi ringkas, mudah disimpan di mobil",
      "Dilengkapi nozzle tambahan untuk sudut sempit",
    ],
    specifications: [
      { label: "Daya", value: "12V (colokan mobil)" },
      { label: "Panjang Kabel", value: "4.5 meter" },
      { label: "Berat", value: "±450 gram" },
    ],
    images: [
      "https://images.unsplash.com/photo-1605559911160-a3d95d213904?w=700&q=80",
      "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=700&q=80",
    ],
    reviews: [
      { reviewerName: "Agus W.", rating: 4, comment: "Lumayan kuat buat bersihin sela-sela jok, kabelnya panjang." },
    ],
  },
  {
    name: "Car Charger Fast Charging Dual USB 36W",
    categorySlug: "otomotif",
    platformSlug: "shopee",
    price: 35000,
    compareAtPrice: 55000,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    description:
      "Charger mobil dengan 2 port USB fast charging 36W, cukup untuk mengisi daya 2 perangkat sekaligus dengan cepat. Bodi kompak dengan indikator LED biru.",
    highlights: [
      "Fast charging 36W, isi daya 2 perangkat sekaligus",
      "Bodi kompak, tidak menutupi colokan lain",
      "Dilengkapi proteksi arus berlebih",
    ],
    specifications: [
      { label: "Daya Output", value: "36W (Dual USB)" },
      { label: "Input", value: "12-24V DC" },
      { label: "Proteksi", value: "Over-current & Over-heat" },
    ],
    images: ["https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=700&q=80"],
    reviews: [
      { reviewerName: "Hendra S.", rating: 5, comment: "Ngecas cepet buat 2 HP sekaligus, ga bikin mobil pop up colokannya." },
    ],
  },
];

async function main() {
  await prisma.siteSetting.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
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
      where: { slug: platform.slug },
      create: platform,
      update: platform,
    });
  }

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: {
        name: category.name,
        detailTemplate: category.detailTemplate,
        themeKey: category.themeKey,
        sortOrder: category.sortOrder,
      },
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
    where: { slug: "super-admin" },
    create: {
      name: "Super Admin",
      slug: "super-admin",
      description: "Akses penuh ke seluruh menu CMS.",
      sortOrder: 0,
      privileges: { create: allPrivileges.map((p) => ({ privilegeId: p.id })) },
    },
    update: {},
  });

  const adminRole = await prisma.role.upsert({
    where: { slug: "admin" },
    create: {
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
      name: adminName,
      email: adminEmail,
      roleId: superAdminRole.id,
      passwordHash: await bcrypt.hash(adminPassword, 10),
    },
    update: {},
  });

  for (const [index, product] of products.entries()) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: product.categorySlug } });
    const platform = await prisma.platform.findUniqueOrThrow({ where: { slug: product.platformSlug } });
    const slug = slugify(product.name);

    const sharedData = {
      name: product.name,
      categoryId: category.id,
      platformId: platform.id,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      badge: product.badge,
      imageUrl: product.imageUrl,
      affiliateUrl: product.affiliateUrl,
      description: product.description,
      highlights: product.highlights,
      specifications: product.specifications,
      sortOrder: index,
    };

    await prisma.product.upsert({
      where: { slug },
      create: {
        ...sharedData,
        slug,
        images: { create: product.images.map((url, imgIndex) => ({ url, sortOrder: imgIndex })) },
        reviews: {
          create: product.reviews.map((review, reviewIndex) => ({ ...review, sortOrder: reviewIndex })),
        },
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
      },
    });
  }

  console.log(`Seed selesai. Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
