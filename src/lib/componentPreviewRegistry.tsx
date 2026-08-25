import type { ReactNode } from "react";
import { CustomComponentRenderer } from "@/components/platform/CustomComponentRenderer";
import { substituteFieldPlaceholders } from "@/lib/componentUpload/renderCustomComponent";
import { parseFieldSchema, defaultsFromFieldSchema } from "@/lib/customComponentFields";
import { renderHeaderVariant } from "@/components/catalog/headers";
import { SarabHeader } from "@/components/homepage/sarab/SarabHeader";
import { FooterBlockDefault } from "@/components/page/blocks/FooterBlockDefault";
import { FooterBlockMinimal } from "@/components/page/blocks/FooterBlockMinimal";
import { SarabFooter } from "@/components/homepage/sarab/SarabFooter";
import { HeroBlock } from "@/components/page/blocks/HeroBlock";
import { HeroBlockCentered } from "@/components/page/blocks/HeroBlockCentered";
import { SarabHero } from "@/components/homepage/sarab/SarabHero";
import { StoryBlock } from "@/components/page/blocks/StoryBlock";
import { StoryBlockStacked } from "@/components/page/blocks/StoryBlockStacked";
import { SarabAbout } from "@/components/homepage/sarab/SarabAbout";
import { FeaturedProductsBlock } from "@/components/page/blocks/FeaturedProductsBlock";
import { FeaturedProductsBlockCarousel } from "@/components/page/blocks/FeaturedProductsBlockCarousel";
import { SarabMenu } from "@/components/homepage/sarab/SarabMenu";
import { AllProductsBlock } from "@/components/page/blocks/AllProductsBlock";
import { AllProductsBlockCompact } from "@/components/page/blocks/AllProductsBlockCompact";
import { GalleryBlock } from "@/components/page/blocks/GalleryBlock";
import { GalleryBlockMasonry } from "@/components/page/blocks/GalleryBlockMasonry";
import { SarabGallery } from "@/components/homepage/sarab/SarabGallery";
import { IngredientsBlock } from "@/components/page/blocks/IngredientsBlock";
import { IngredientsBlockList } from "@/components/page/blocks/IngredientsBlockList";
import { ProfileSpotlightBlock } from "@/components/page/blocks/ProfileSpotlightBlock";
import { ProfileSpotlightBlockCentered } from "@/components/page/blocks/ProfileSpotlightBlockCentered";
import { SarabTeam } from "@/components/homepage/sarab/SarabTeam";
import { TestimonialBlock } from "@/components/page/blocks/TestimonialBlock";
import { TestimonialBlockSingle } from "@/components/page/blocks/TestimonialBlockSingle";
import { SarabTestimonials } from "@/components/homepage/sarab/SarabTestimonials";
import { CtaBlock } from "@/components/page/blocks/CtaBlock";
import { CtaBlockSplit } from "@/components/page/blocks/CtaBlockSplit";
import { SarabSpecialOffer } from "@/components/homepage/sarab/SarabSpecialOffer";
import { SarabNewsletter } from "@/components/homepage/sarab/SarabNewsletter";
import { SarabHistory } from "@/components/homepage/sarab/SarabHistory";
import { SarabBlog } from "@/components/homepage/sarab/SarabBlog";
import { SarabReservation } from "@/components/homepage/sarab/SarabReservation";
import { SarabContact } from "@/components/homepage/sarab/SarabContact";
import { SarabHours } from "@/components/homepage/sarab/SarabHours";
import { SarabCategoryStrip } from "@/components/homepage/sarab/SarabCategoryStrip";
import { SarabMarquee } from "@/components/homepage/sarab/SarabMarquee";
import { StandardTemplate } from "@/components/catalog/product-detail/templates/StandardTemplate";
import { VisualTemplate } from "@/components/catalog/product-detail/templates/VisualTemplate";
import { SpecTemplate } from "@/components/catalog/product-detail/templates/SpecTemplate";
import type { CategoryTheme } from "@/lib/categoryThemes";
import type { ProductCardData, ProductDetailData, DealProductData, FeaturedReview } from "@/lib/products";
import type { StaffMemberData, MilestoneData, ArticleData, BusinessHourRow, MenuCategoryTile } from "@/lib/sarabContent";

const PREVIEW_SITE_NAME = "Nama Toko";
const PREVIEW_ACCENT = "#16a34a";
// Warna preview lokal, sengaja tidak bergantung pada tabel Theme (yang dibaca async dari DB) —
// registry ini dipakai untuk render live di client component (ComponentTable), jadi harus sync.
const PREVIEW_THEME: CategoryTheme = {
  key: "fresh-green",
  label: "Fresh Green (Default)",
  mode: "light",
  accent: "#558b2f",
  accentSoft: "#f1f8e9",
  band: "#f1f8e9",
  bandText: "#201a12",
};
const PREVIEW_CATEGORIES = [
  { name: "Skincare", slug: "skincare" },
  { name: "Body Care", slug: "body-care" },
];

const PREVIEW_FOOTER_DATA = {
  text: "Halaman ini berisi tautan affiliate ke marketplace. Kami bisa mendapat komisi tanpa biaya tambahan untukmu.",
  contactWhatsapp: "0812-3456-7890",
  contactEmail: "halo@tokokamu.id",
};

const PREVIEW_HERO_DATA = {
  heading: "Belanja Cerdas, Hidup Lebih Nyaman",
  subheading: "Produk pilihan yang dikurasi khusus supaya kamu nggak perlu scroll lama-lama.",
  ctaLabel: "Jelajahi Produk",
  ctaHref: "/produk",
  accentColor: null,
  productIds: [],
};

const PREVIEW_HERO_PRODUCTS: ProductCardData[] = [
  {
    id: "preview-1",
    slug: "preview-1",
    name: "Serum Niacinamide",
    price: 39000,
    compareAtPrice: 65000,
    badge: "Terlaris",
    imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80",
    dominantColor: "#8bc34a",
    category: { name: "Skincare", slug: "skincare", themeKey: "fresh-green", accent: "#558b2f" },
    platforms: [],
    ratingAverage: 4.8,
    ratingCount: 120,
  },
  {
    id: "preview-2",
    slug: "preview-2",
    name: "Cleanser Gentle Wash",
    price: 45000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80",
    dominantColor: "#fb923c",
    category: { name: "Skincare", slug: "skincare", themeKey: "fresh-green", accent: "#558b2f" },
    platforms: [],
    ratingAverage: 4.6,
    ratingCount: 80,
  },
  {
    id: "preview-3",
    slug: "preview-3",
    name: "Sunscreen SPF 50",
    price: 55000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=600&q=80",
    dominantColor: "#f59e0b",
    category: { name: "Skincare", slug: "skincare", themeKey: "fresh-green", accent: "#558b2f" },
    platforms: [],
    ratingAverage: 4.7,
    ratingCount: 64,
  },
  {
    id: "preview-4",
    slug: "preview-4",
    name: "Moisturizer Gel Cream",
    price: 42000,
    compareAtPrice: 60000,
    badge: "Diskon",
    imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80",
    dominantColor: "#22c55e",
    category: { name: "Body Care", slug: "body-care", themeKey: "fresh-green", accent: "#558b2f" },
    platforms: [],
    ratingAverage: 4.9,
    ratingCount: 210,
  },
  {
    id: "preview-5",
    slug: "preview-5",
    name: "Toner Centella",
    price: 38000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=600&q=80",
    dominantColor: "#65a30d",
    category: { name: "Skincare", slug: "skincare", themeKey: "fresh-green", accent: "#558b2f" },
    platforms: [],
    ratingAverage: 4.5,
    ratingCount: 52,
  },
  {
    id: "preview-6",
    slug: "preview-6",
    name: "Body Lotion Aloe Vera",
    price: 32000,
    compareAtPrice: null,
    badge: null,
    imageUrl: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=600&q=80",
    dominantColor: "#84cc16",
    category: { name: "Body Care", slug: "body-care", themeKey: "fresh-green", accent: "#558b2f" },
    platforms: [],
    ratingAverage: 4.4,
    ratingCount: 38,
  },
];

const PREVIEW_PAGE = { items: PREVIEW_HERO_PRODUCTS, hasMore: false, total: PREVIEW_HERO_PRODUCTS.length };

const PREVIEW_STORY_DATA = {
  heading: "Cerita di Balik Produk Kami",
  body: "Kami memulai dari dapur kecil dengan satu tujuan: menghadirkan produk berkualitas dengan harga yang masuk akal untuk semua orang.",
  imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=700&q=80",
  imagePosition: "left" as const,
};

const PREVIEW_GALLERY_DATA = {
  heading: "Momen Bersama Pelanggan",
  images: [
    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
    "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
    "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500&q=80",
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&q=80",
    "https://images.unsplash.com/photo-1608198093002-ad4e005484ec?w=500&q=80",
    "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=500&q=80",
  ],
};

const PREVIEW_INGREDIENTS_DATA = {
  heading: "Bahan Pilihan",
  items: [
    { name: "Niacinamide 10%", description: "Mencerahkan dan meratakan warna kulit.", imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200&q=80" },
    { name: "Centella Asiatica", description: "Menenangkan kulit sensitif dan iritasi.", imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&q=80" },
    { name: "Zinc PCA", description: "Mengontrol minyak berlebih di wajah.", imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=200&q=80" },
  ],
};

const PREVIEW_PROFILE_DATA = {
  name: "Sarah Amelia",
  role: "Pendiri & Peracik Formula",
  body: "Dengan pengalaman lebih dari 8 tahun di industri kecantikan, Sarah memastikan setiap produk diracik dengan bahan aman dan efektif.",
  imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
  badgeLabel: "8+ Tahun",
  ctaLabel: "Kenali Lebih Jauh",
  ctaHref: "/halaman",
  imagePosition: "left" as const,
};

const PREVIEW_TESTIMONIAL_DATA = {
  heading: "Kata Mereka Tentang Kami",
  items: [
    { name: "Dinda P.", quote: "Kualitasnya bagus banget dan pengirimannya cepat!", rating: 5 },
    { name: "Rangga S.", quote: "Sudah repeat order 3 kali, selalu puas.", rating: 5 },
    { name: "Melati W.", quote: "Harga bersahabat, hasil maksimal.", rating: 4 },
  ],
};

const PREVIEW_CTA_DATA = {
  heading: "Siap Belanja Produk Favoritmu?",
  subheading: "Ribuan produk pilihan menunggu untuk kamu jelajahi hari ini.",
  buttonLabel: "Mulai Belanja",
  buttonHref: "/produk",
};

const PREVIEW_STAFF: StaffMemberData[] = [
  { id: "s1", name: "Chef Budi", role: "Head Chef", experienceYears: 12, imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=300&q=80" },
  { id: "s2", name: "Chef Rina", role: "Sous Chef", experienceYears: 8, imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&q=80" },
  { id: "s3", name: "Chef Dimas", role: "Pastry Chef", experienceYears: 6, imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=300&q=80" },
  { id: "s4", name: "Chef Nadia", role: "Grill Master", experienceYears: 10, imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300&q=80" },
];

const PREVIEW_MILESTONES: MilestoneData[] = [
  { id: "m1", year: "2018", title: "Dapur Kecil Pertama", description: "Memulai usaha dari dapur rumahan dengan 3 menu andalan." },
  { id: "m2", year: "2021", title: "Buka Cabang Pertama", description: "Ekspansi ke lokasi pertama karena permintaan terus meningkat." },
  { id: "m3", year: "2024", title: "Hadir Secara Online", description: "Meluncurkan pemesanan online untuk jangkauan lebih luas." },
];

const PREVIEW_ARTICLES: ArticleData[] = [
  { id: "a1", title: "5 Tips Memilih Bahan Segar", slug: "tips-bahan-segar", excerpt: "Cara mudah memilih bahan berkualitas untuk masakan rumahan.", coverImageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80", author: "Tim Redaksi", tag: "Tips", publishedAt: new Date("2026-06-01") },
  { id: "a2", title: "Resep Favorit Musim Ini", slug: "resep-favorit", excerpt: "Kumpulan resep yang paling banyak dicari pelanggan.", coverImageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80", author: "Chef Budi", tag: "Resep", publishedAt: new Date("2026-05-20") },
  { id: "a3", title: "Di Balik Dapur Kami", slug: "di-balik-dapur", excerpt: "Cerita keseharian tim dapur menyiapkan menu terbaik.", coverImageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500&q=80", author: "Tim Redaksi", tag: "Cerita", publishedAt: new Date("2026-05-05") },
];

const PREVIEW_HOURS: BusinessHourRow[] = [
  { day: "Senin - Selasa", open: "", close: "", closed: true },
  { day: "Rabu - Kamis", open: "09.00", close: "22.00", closed: false },
  { day: "Jumat", open: "09.00", close: "23.00", closed: false },
  { day: "Sabtu", open: "10.00", close: "23.30", closed: false },
  { day: "Minggu", open: "11.00", close: "21.00", closed: false },
];

const PREVIEW_CATEGORY_TILES: MenuCategoryTile[] = [
  { name: "Makanan Utama", slug: "makanan-utama", imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=200&q=80", count: 12 },
  { name: "Minuman", slug: "minuman", imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=200&q=80", count: 8 },
  { name: "Dessert", slug: "dessert", imageUrl: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=200&q=80", count: 6 },
  { name: "Camilan", slug: "camilan", imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&q=80", count: 5 },
];

const PREVIEW_DEAL: DealProductData = {
  ...PREVIEW_HERO_PRODUCTS[0],
  description: "Serum andalan dengan formula ringan yang mudah menyerap.",
  discountPercent: 40,
};

const PREVIEW_REVIEWS: FeaturedReview[] = [
  { id: "r1", reviewerName: "Dinda P.", rating: 5, comment: "Kualitasnya bagus banget dan pengirimannya cepat!", productName: "Serum Niacinamide", productSlug: "preview-1" },
  { id: "r2", reviewerName: "Rangga S.", rating: 5, comment: "Sudah repeat order 3 kali, selalu puas.", productName: "Cleanser Gentle Wash", productSlug: "preview-2" },
  { id: "r3", reviewerName: "Melati W.", rating: 4, comment: "Harga bersahabat, hasil maksimal.", productName: "Sunscreen SPF 50", productSlug: "preview-3" },
];

const PREVIEW_MARQUEE_ITEMS = ["Gratis Ongkir Area Kota", "Buka Setiap Hari", "Pesan Antar 20 Menit", "Menu Baru Setiap Bulan"];

const PREVIEW_PRODUCT_DETAIL: ProductDetailData = {
  ...PREVIEW_HERO_PRODUCTS[0],
  description:
    "Serum ringan dengan Niacinamide 10% dan Zinc PCA untuk membantu mencerahkan dan mengontrol minyak berlebih. Cocok dipakai pagi dan malam untuk kulit yang lebih sehat dan merata.",
  highlights: ["Mencerahkan kulit kusam", "Mengontrol minyak berlebih", "Tekstur ringan, cepat menyerap", "Aman untuk kulit sensitif"],
  specifications: [
    { label: "Volume", value: "30ml" },
    { label: "Jenis Kulit", value: "Semua jenis kulit" },
    { label: "Kandungan Utama", value: "Niacinamide 10%, Zinc PCA 1%" },
    { label: "Masa Simpan", value: "24 bulan setelah dibuka" },
  ],
  categoryId: "preview-category",
  images: [
    { id: "img-1", url: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=700&q=80" },
    { id: "img-2", url: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=700&q=80" },
    { id: "img-3", url: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=700&q=80" },
  ],
  category: { name: "Skincare", slug: "skincare", themeKey: "fresh-green", detailTemplate: "standard", accent: "#558b2f" },
  page: { name: "Glow Naturals", slug: "glow-naturals" },
  platforms: [
    { platformId: "shopee", affiliateUrl: "#", name: "Shopee", slug: "shopee", color: "orange" },
    { platformId: "tiktok-shop", affiliateUrl: "#", name: "TikTok Shop", slug: "tiktok-shop", color: "black" },
  ],
  reviews: [
    { id: "rv-1", reviewerName: "Dinda P.", rating: 5, comment: "Kulit jadi lebih cerah dalam 2 minggu pemakaian!", reviewedAt: new Date("2026-06-10") },
    { id: "rv-2", reviewerName: "Rangga S.", rating: 4, comment: "Bagus, tapi butuh waktu untuk lihat hasilnya.", reviewedAt: new Date("2026-05-28") },
  ],
  ratingAverage: 4.8,
  ratingCount: 120,
};
const PREVIEW_PRODUCT_DETAIL_RELATED = PREVIEW_HERO_PRODUCTS.slice(1, 5);

// Warna (brand-*, accent-*, ink-*, cream-*) dan font komponen storefront ditentukan lewat
// custom property yang di-scope per class di globals.css (.storefront-theme / .theme-sarab),
// bukan warna Tailwind default — tanpa wrapper ini komponen ikut palet `.platform-theme`
// milik admin dan preview-nya jadi beda dari tampilan aslinya di situs publik.
function withThemeScope(scope: "storefront-theme" | "theme-sarab", node: ReactNode): ReactNode {
  return <div className={`${scope} contents`}>{node}</div>;
}

export function renderComponentPreview(slug: string): ReactNode | null {
  switch (slug) {
    case "header-classic":
      return withThemeScope(
        "storefront-theme",
        renderHeaderVariant("classic", { siteName: PREVIEW_SITE_NAME, accent: PREVIEW_ACCENT })
      );
    case "header-bold":
      return withThemeScope(
        "storefront-theme",
        renderHeaderVariant("bold", { siteName: PREVIEW_SITE_NAME, accent: PREVIEW_ACCENT })
      );
    case "header-minimal":
      return withThemeScope(
        "storefront-theme",
        renderHeaderVariant("minimal", { siteName: PREVIEW_SITE_NAME, accent: PREVIEW_ACCENT })
      );
    case "header-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabHeader siteName="Nama Resto" contactWhatsapp="0812-3456-7890" contactEmail="halo@resto.id" />
      );
    case "footer-default":
      return withThemeScope(
        "storefront-theme",
        <FooterBlockDefault data={PREVIEW_FOOTER_DATA} theme={PREVIEW_THEME} />
      );
    case "footer-minimal":
      return withThemeScope(
        "storefront-theme",
        <FooterBlockMinimal data={PREVIEW_FOOTER_DATA} theme={PREVIEW_THEME} />
      );
    case "footer-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabFooter
          siteName="Nama Resto"
          description="Fast food & restaurant favorit dengan cita rasa otentik, dikurasi khusus untukmu."
          contactAddress="Jl. Contoh Raya No. 10, Jakarta"
          contactWhatsapp="0812-3456-7890"
          contactEmail="halo@resto.id"
        />
      );
    case "hero-default":
      return withThemeScope(
        "storefront-theme",
        <HeroBlock data={PREVIEW_HERO_DATA} theme={PREVIEW_THEME} products={PREVIEW_HERO_PRODUCTS} />
      );
    case "hero-centered":
      return withThemeScope(
        "storefront-theme",
        <HeroBlockCentered data={PREVIEW_HERO_DATA} theme={PREVIEW_THEME} products={PREVIEW_HERO_PRODUCTS} />
      );
    case "hero-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabHero
          eyebrow="Restoran Favorit"
          heading="Nikmati Cita Rasa"
          highlight="Otentik"
          description="Menu andalan dengan bahan segar pilihan, disiapkan langsung oleh chef berpengalaman."
          imageUrl="https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=900&q=80"
          stats={[
            { value: "10rb+", label: "Pesanan" },
            { value: "4.9/5", label: "Rating" },
            { value: "20 Menit", label: "Pengantaran" },
          ]}
        />
      );
    case "story-default":
      return withThemeScope("storefront-theme", <StoryBlock data={PREVIEW_STORY_DATA} theme={PREVIEW_THEME} />);
    case "story-stacked":
      return withThemeScope("storefront-theme", <StoryBlockStacked data={PREVIEW_STORY_DATA} theme={PREVIEW_THEME} />);
    case "story-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabAbout
          imageUrl="https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80"
          secondaryImageUrl="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=300&q=80"
          description="Berawal dari resep keluarga, kini kami hadir untuk berbagi cita rasa otentik ke lebih banyak orang."
          yearsLabel="8+"
        />
      );
    case "featured-products-default":
      return withThemeScope(
        "storefront-theme",
        <FeaturedProductsBlock data={PREVIEW_HERO_DATA} theme={PREVIEW_THEME} products={PREVIEW_HERO_PRODUCTS} />
      );
    case "featured-products-carousel":
      return withThemeScope(
        "storefront-theme",
        <FeaturedProductsBlockCarousel data={PREVIEW_HERO_DATA} theme={PREVIEW_THEME} products={PREVIEW_HERO_PRODUCTS} />
      );
    case "featured-products-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabMenu products={PREVIEW_HERO_PRODUCTS} categories={PREVIEW_CATEGORIES} />
      );
    case "all-products-default":
      return withThemeScope(
        "storefront-theme",
        <AllProductsBlock
          data={PREVIEW_HERO_DATA}
          theme={PREVIEW_THEME}
          pageSlug="preview"
          page={PREVIEW_PAGE}
          categories={PREVIEW_CATEGORIES}
        />
      );
    case "all-products-compact":
      return withThemeScope(
        "storefront-theme",
        <AllProductsBlockCompact
          data={PREVIEW_HERO_DATA}
          theme={PREVIEW_THEME}
          pageSlug="preview"
          page={PREVIEW_PAGE}
          categories={PREVIEW_CATEGORIES}
        />
      );
    case "gallery-default":
      return withThemeScope("storefront-theme", <GalleryBlock data={PREVIEW_GALLERY_DATA} theme={PREVIEW_THEME} />);
    case "gallery-masonry":
      return withThemeScope("storefront-theme", <GalleryBlockMasonry data={PREVIEW_GALLERY_DATA} theme={PREVIEW_THEME} />);
    case "gallery-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabGallery
          items={PREVIEW_GALLERY_DATA.images.map((imageUrl, i) => ({ name: `Foto Menu ${i + 1}`, imageUrl }))}
        />
      );
    case "ingredients-default":
      return withThemeScope("storefront-theme", <IngredientsBlock data={PREVIEW_INGREDIENTS_DATA} theme={PREVIEW_THEME} />);
    case "ingredients-list":
      return withThemeScope("storefront-theme", <IngredientsBlockList data={PREVIEW_INGREDIENTS_DATA} theme={PREVIEW_THEME} />);
    case "profile-spotlight-default":
      return withThemeScope("storefront-theme", <ProfileSpotlightBlock data={PREVIEW_PROFILE_DATA} theme={PREVIEW_THEME} />);
    case "profile-spotlight-centered":
      return withThemeScope(
        "storefront-theme",
        <ProfileSpotlightBlockCentered data={PREVIEW_PROFILE_DATA} theme={PREVIEW_THEME} />
      );
    case "team-sarab":
      return withThemeScope("theme-sarab", <SarabTeam staff={PREVIEW_STAFF} />);
    case "testimonial-default":
      return withThemeScope("storefront-theme", <TestimonialBlock data={PREVIEW_TESTIMONIAL_DATA} theme={PREVIEW_THEME} />);
    case "testimonial-single":
      return withThemeScope(
        "storefront-theme",
        <TestimonialBlockSingle data={PREVIEW_TESTIMONIAL_DATA} theme={PREVIEW_THEME} />
      );
    case "testimonial-sarab":
      return withThemeScope("theme-sarab", <SarabTestimonials reviews={PREVIEW_REVIEWS} />);
    case "cta-default":
      return withThemeScope("storefront-theme", <CtaBlock data={PREVIEW_CTA_DATA} theme={PREVIEW_THEME} />);
    case "cta-split":
      return withThemeScope("storefront-theme", <CtaBlockSplit data={PREVIEW_CTA_DATA} theme={PREVIEW_THEME} />);
    case "promo-sarab":
      return withThemeScope("theme-sarab", <SarabSpecialOffer deal={PREVIEW_DEAL} durationSeconds={8 * 60 * 60} />);
    case "newsletter-sarab":
      return withThemeScope("theme-sarab", <SarabNewsletter />);
    case "timeline-sarab":
      return withThemeScope("theme-sarab", <SarabHistory milestones={PREVIEW_MILESTONES} />);
    case "blog-sarab":
      return withThemeScope("theme-sarab", <SarabBlog articles={PREVIEW_ARTICLES} />);
    case "reservation-sarab":
      return withThemeScope("theme-sarab", <SarabReservation />);
    case "contact-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabContact
          contactAddress="Jl. Contoh Raya No. 10, Jakarta"
          contactWhatsapp="0812-3456-7890"
          contactEmail="halo@resto.id"
        />
      );
    case "hours-sarab":
      return withThemeScope(
        "theme-sarab",
        <SarabHours
          hours={PREVIEW_HOURS}
          contactAddress="Jl. Contoh Raya No. 10, Jakarta"
          contactWhatsapp="0812-3456-7890"
          contactEmail="halo@resto.id"
        />
      );
    case "category-strip-sarab":
      return withThemeScope("theme-sarab", <SarabCategoryStrip categories={PREVIEW_CATEGORY_TILES} />);
    case "marquee-sarab":
      return withThemeScope("theme-sarab", <SarabMarquee items={PREVIEW_MARQUEE_ITEMS} />);
    case "product-detail-standard":
      return withThemeScope(
        "storefront-theme",
        <StandardTemplate
          product={PREVIEW_PRODUCT_DETAIL}
          relatedProducts={PREVIEW_PRODUCT_DETAIL_RELATED}
          theme={PREVIEW_THEME}
        />
      );
    case "product-detail-visual":
      return withThemeScope(
        "storefront-theme",
        <VisualTemplate
          product={PREVIEW_PRODUCT_DETAIL}
          relatedProducts={PREVIEW_PRODUCT_DETAIL_RELATED}
          theme={PREVIEW_THEME}
        />
      );
    case "product-detail-spec":
      return withThemeScope(
        "storefront-theme",
        <SpecTemplate
          product={PREVIEW_PRODUCT_DETAIL}
          relatedProducts={PREVIEW_PRODUCT_DETAIL_RELATED}
          theme={PREVIEW_THEME}
        />
      );
    default:
      return null;
  }
}

export function hasComponentPreview(slug: string): boolean {
  return renderComponentPreview(slug) !== null;
}

/** Preview komponen "custom" (hasil upload template) — beda dari `renderComponentPreview`
 * karena butuh data baris `Component` sesungguhnya (htmlTemplate/cssSource/fieldSchema), bukan
 * cuma slug string, dan tidak bisa dimasukkan ke switch statis di atas. Field diisi nilai
 * `defaultValue` dari `fieldSchema`, mirip cara `PREVIEW_*` dipakai untuk block bawaan. */
export function renderCustomComponentPreview(component: {
  htmlTemplate: string | null;
  cssSource: string | null;
  fieldSchema: unknown;
}): ReactNode {
  const fields = parseFieldSchema(component.fieldSchema);
  const data = defaultsFromFieldSchema(fields);
  const html = substituteFieldPlaceholders(component.htmlTemplate ?? "", data, fields);
  return <CustomComponentRenderer html={html} css={component.cssSource ?? ""} />;
}
