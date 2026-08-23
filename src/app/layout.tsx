import type { Metadata } from "next";
import { Suspense } from "react";
import { Jost, Cormorant_Garamond, Poppins, Playfair_Display, Dancing_Script } from "next/font/google";
import { getSiteSettings } from "@/lib/settings";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

// Dipakai khusus lewat scope `.storefront-theme` di globals.css (tema situs publik) —
// admin/platform tetap pakai Jost/Century Gothic seperti sebelumnya.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// Dipakai khusus lewat scope `.theme-sarab` di globals.css (tema situs publik varian
// "sarab" — restoran/fast-food).
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin"],
  weight: ["700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: `${settings.siteName} — Rekomendasi Produk Pilihan`,
    description: settings.heroDescription,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${jost.variable} ${cormorant.variable} ${poppins.variable} ${playfair.variable} ${dancingScript.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream-100 text-ink-900">
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
