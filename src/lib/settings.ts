import { prisma } from "@/lib/prisma";

const DEFAULT_SETTINGS = {
  siteName: "Affiliate App",
  tagline: "Kurasi Belanja Harian",
  heroDescription:
    "Produk pilihan dari Shopee & TikTok Shop, dikurasi supaya kamu nggak perlu scroll lama-lama.",
  footerDescription:
    "Halaman ini berisi tautan affiliate ke Shopee dan TikTok Shop. Jika kamu membeli produk melalui tautan di halaman ini, kami bisa mendapatkan komisi tanpa biaya tambahan untukmu.",
  contactWhatsapp: null as string | null,
  contactEmail: null as string | null,
  homepageTemplate: "minimal",
};

export async function getSiteSettings() {
  const settings = await prisma.siteSetting.findUnique({ where: { id: "singleton" } });
  return settings ?? { id: "singleton", ...DEFAULT_SETTINGS, updatedAt: new Date() };
}
