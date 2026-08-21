import { getSiteSettings } from "@/lib/settings";
import { requireAdmin, hasPrivilege } from "@/lib/session";
import { SiteSettingForm } from "@/components/admin/SiteSettingForm";
import { AccessDenied } from "@/components/admin/AccessDenied";

export const metadata = { title: "Pengaturan Situs — Affiliate App CMS" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireAdmin();
  if (!hasPrivilege(admin, "settings")) return <AccessDenied />;
  const settings = await getSiteSettings();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900">Pengaturan Situs</h1>
        <p className="text-sm text-ink-500">
          Ubah nama, tagline, dan teks yang tampil di halaman katalog publik.
        </p>
      </div>

      <SiteSettingForm
        defaultValues={{
          siteName: settings.siteName,
          tagline: settings.tagline,
          heroDescription: settings.heroDescription,
          footerDescription: settings.footerDescription,
          contactWhatsapp: settings.contactWhatsapp,
          contactEmail: settings.contactEmail,
          homepageTemplate: settings.homepageTemplate,
        }}
      />
    </div>
  );
}
