import { redirect } from "next/navigation";
import { getSiteSettings } from "@/lib/settings";
import { MinimalHomepage } from "@/components/homepage/MinimalHomepage";
import { ShowcaseHomepage } from "@/components/homepage/ShowcaseHomepage";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;

  // URL lama `/?category=slug` sekarang punya halaman sendiri. Redirect supaya
  // tautan & bookmark lama tetap jalan dan hanya ada satu URL kanonik per kategori.
  if (category) {
    redirect(`/kategori/${encodeURIComponent(category)}`);
  }

  const settings = await getSiteSettings();

  if (settings.homepageTemplate === "showcase") {
    return <ShowcaseHomepage settings={settings} q={q} />;
  }

  return <MinimalHomepage settings={settings} q={q} />;
}
