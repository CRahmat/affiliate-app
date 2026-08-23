import { prisma } from "@/lib/prisma";

export const DEFAULT_SETTINGS = {
  siteName: "Affiliate App",
  tagline: "Kurasi Belanja Harian",
  heroDescription:
    "Produk pilihan dari Shopee & TikTok Shop, dikurasi supaya kamu nggak perlu scroll lama-lama.",
  footerDescription:
    "Halaman ini berisi tautan affiliate ke Shopee dan TikTok Shop. Jika kamu membeli produk melalui tautan di halaman ini, kami bisa mendapatkan komisi tanpa biaya tambahan untukmu.",
  contactWhatsapp: null as string | null,
  contactEmail: null as string | null,
  contactAddress: null as string | null,
  homeTheme: "furniture",
  businessHours: null as unknown,
};

export type SiteSettingsData = {
  siteName: string;
  tagline: string;
  heroDescription: string;
  footerDescription: string;
  contactWhatsapp: string | null;
  contactEmail: string | null;
  contactAddress: string | null;
  homeTheme: string;
  businessHours: unknown;
};

export async function getSiteSettings(): Promise<SiteSettingsData> {
  const settings = await prisma.siteSetting.findFirst();
  return settings ?? DEFAULT_SETTINGS;
}
