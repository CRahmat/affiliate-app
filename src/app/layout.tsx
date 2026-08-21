import type { Metadata } from "next";
import { Suspense } from "react";
import { Jost } from "next/font/google";
import { getSiteSettings } from "@/lib/settings";
import { PageViewTracker } from "@/components/analytics/PageViewTracker";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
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
    <html lang="id" className={`${jost.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-cream-100 text-ink-900">
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
