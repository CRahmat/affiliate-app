import { getSiteSettings } from "@/lib/settings";
import { ShowcaseHomepage } from "@/components/homepage/ShowcaseHomepage";

export const metadata = { title: "Preview: Showcase Homepage" };
export const revalidate = 60;

export default async function ShowcasePreviewPage() {
  const settings = await getSiteSettings();
  return <ShowcaseHomepage settings={settings} />;
}
