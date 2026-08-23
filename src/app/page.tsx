import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/settings";
import { FurnitureHome } from "@/components/homepage/FurnitureHome";
import { SarabHome } from "@/components/homepage/sarab/SarabHome";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: `${settings.siteName} — ${settings.tagline}`,
    description: settings.heroDescription,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const settings = await getSiteSettings();

  if (settings.homeTheme === "sarab") {
    return <SarabHome settings={settings} />;
  }

  return <FurnitureHome settings={settings} />;
}
