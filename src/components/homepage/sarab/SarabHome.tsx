import {
  getMostViewedProducts,
  getLatestProducts,
  getDealsOfTheDay,
  getFeaturedReviews,
  getProductsPage,
} from "@/lib/products";
import {
  getStaffMembers,
  getMilestones,
  getArticles,
  getOverallRating,
  deriveCategoriesFromProducts,
  parseBusinessHours,
} from "@/lib/sarabContent";
import type { SiteSettingsData } from "@/lib/settings";
import { SarabHeader } from "@/components/homepage/sarab/SarabHeader";
import { SarabHero } from "@/components/homepage/sarab/SarabHero";
import { SarabMarquee } from "@/components/homepage/sarab/SarabMarquee";
import { SarabCategoryStrip } from "@/components/homepage/sarab/SarabCategoryStrip";
import { SarabAbout } from "@/components/homepage/sarab/SarabAbout";
import { SarabMenu } from "@/components/homepage/sarab/SarabMenu";
import { SarabSpecialOffer } from "@/components/homepage/sarab/SarabSpecialOffer";
import { SarabGallery } from "@/components/homepage/sarab/SarabGallery";
import { SarabHistory } from "@/components/homepage/sarab/SarabHistory";
import { SarabTeam } from "@/components/homepage/sarab/SarabTeam";
import { SarabHours } from "@/components/homepage/sarab/SarabHours";
import { SarabTestimonials } from "@/components/homepage/sarab/SarabTestimonials";
import { SarabReservation } from "@/components/homepage/sarab/SarabReservation";
import { SarabBlog } from "@/components/homepage/sarab/SarabBlog";
import { SarabNewsletter } from "@/components/homepage/sarab/SarabNewsletter";
import { SarabContact } from "@/components/homepage/sarab/SarabContact";
import { SarabFooter } from "@/components/homepage/sarab/SarabFooter";

const MARQUEE_FALLBACK = ["Menu Favorit", "Bahan Segar Setiap Hari", "Diracik dengan Sepenuh Hati"];

export async function SarabHome({ settings }: { settings: SiteSettingsData }) {
  const [menuProducts, trending, latest, deals, reviews, staff, milestones, articles, rating] =
    await Promise.all([
      getProductsPage({ page: 1 }).then((r) => r.items),
      getMostViewedProducts(4),
      getLatestProducts(8),
      getDealsOfTheDay(1),
      getFeaturedReviews(6),
      getStaffMembers(4),
      getMilestones(4),
      getArticles(3),
      getOverallRating(),
    ]);

  const categories = deriveCategoriesFromProducts(menuProducts);
  const spotlight = trending[0] ?? latest[0] ?? null;
  const deal = deals[0] ?? null;
  const businessHours = parseBusinessHours(settings.businessHours);
  const marqueeItems = categories.length > 0 ? categories.map((c) => c.name) : MARQUEE_FALLBACK;

  const stats: { value: string; label: string }[] = [{ value: String(menuProducts.length), label: "Menu Tersedia" }];
  if (rating) stats.push({ value: rating.average.toFixed(1), label: `Dari ${rating.count} Ulasan` });
  if (milestones.length > 0) {
    const earliestYear = Math.min(...milestones.map((m) => Number(m.year)).filter((y) => !Number.isNaN(y)));
    if (Number.isFinite(earliestYear)) {
      stats.push({ value: `${new Date().getFullYear() - earliestYear}+`, label: "Tahun Pengalaman" });
    }
  }

  const dealCountdownSeconds = 8 * 60 * 60 + 45 * 60;

  return (
    <div className="theme-sarab contents">
      <SarabHeader siteName={settings.siteName} contactWhatsapp={settings.contactWhatsapp} contactEmail={settings.contactEmail} />

      <main className="w-full flex-1 bg-cream-100">
        <SarabHero
          eyebrow={settings.tagline}
          heading="Kelezatan"
          highlight="Untuk Setiap Momen"
          description={settings.heroDescription}
          imageUrl={spotlight?.imageUrl ?? null}
          stats={stats}
        />

        <SarabMarquee items={marqueeItems} />

        <SarabCategoryStrip categories={categories} />

        <SarabAbout
          imageUrl={latest[0]?.imageUrl ?? null}
          secondaryImageUrl={latest[1]?.imageUrl ?? null}
          description={settings.footerDescription}
          yearsLabel={stats.find((s) => s.label === "Tahun Pengalaman")?.value ?? "—"}
        />

        <SarabMenu products={menuProducts} categories={categories} />

        {deal && <SarabSpecialOffer deal={deal} durationSeconds={dealCountdownSeconds} />}

        <SarabGallery items={latest.slice(0, 5).map((p) => ({ name: p.name, imageUrl: p.imageUrl }))} />

        <SarabHistory milestones={milestones} />

        <SarabTeam staff={staff} />

        <SarabHours
          hours={businessHours}
          contactAddress={settings.contactAddress}
          contactWhatsapp={settings.contactWhatsapp}
          contactEmail={settings.contactEmail}
        />

        <SarabTestimonials reviews={reviews} />

        <SarabReservation />

        <SarabBlog articles={articles} />

        <SarabNewsletter />

        <SarabContact
          contactAddress={settings.contactAddress}
          contactWhatsapp={settings.contactWhatsapp}
          contactEmail={settings.contactEmail}
        />
      </main>

      <SarabFooter
        siteName={settings.siteName}
        description={settings.footerDescription}
        contactAddress={settings.contactAddress}
        contactWhatsapp={settings.contactWhatsapp}
        contactEmail={settings.contactEmail}
      />
    </div>
  );
}
