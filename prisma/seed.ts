import { PrismaClient, Platform } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    name: "Serum Niacinamide 10% + Zinc 30ml",
    category: "Skincare",
    platform: Platform.SHOPEE,
    price: 39000,
    compareAtPrice: 65000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    sortOrder: 0,
  },
  {
    name: "Wireless Earbuds TWS Bluetooth 5.3",
    category: "Elektronik",
    platform: Platform.TIKTOK_SHOP,
    price: 89000,
    compareAtPrice: 199000,
    badge: "Diskon",
    imageUrl: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    sortOrder: 1,
  },
  {
    name: "Kaos Oversized Unisex Cotton 24s",
    category: "Fashion",
    platform: Platform.SHOPEE,
    price: 45000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    sortOrder: 2,
  },
  {
    name: "Botol Minum Lipat Silikon 500ml",
    category: "Rumah Tangga",
    platform: Platform.TIKTOK_SHOP,
    price: 25000,
    compareAtPrice: 40000,
    badge: "Baru",
    imageUrl: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    sortOrder: 3,
  },
  {
    name: "Power Bank 10000mAh Fast Charging",
    category: "Elektronik",
    platform: Platform.SHOPEE,
    price: 129000,
    compareAtPrice: 189000,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80",
    affiliateUrl: "https://shopee.co.id/",
    sortOrder: 4,
  },
  {
    name: "Sepatu Sneakers Running Ringan",
    category: "Fashion",
    platform: Platform.TIKTOK_SHOP,
    price: 159000,
    compareAtPrice: 259000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    affiliateUrl: "https://shop.tiktok.com/",
    sortOrder: 5,
  },
];

async function main() {
  for (const product of products) {
    await prisma.product.create({ data: product });
  }
  console.log(`Seed selesai: ${products.length} produk ditambahkan.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
