import { rawPrisma } from "@/lib/prisma";
import { requirePlatformAdmin } from "@/lib/platformSession";
import { SiteSettingForm } from "@/components/admin/SiteSettingForm";
import { TenantSettingsPicker } from "@/components/platform/TenantSettingsPicker";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import { platformUpdateSiteSettingsAction } from "@/app/platform/(dashboard)/organizations/[id]/settings/actions";

export const metadata = { title: "Pengaturan — Platform Admin" };
export const dynamic = "force-dynamic";

export default async function PlatformPengaturanPage({
  searchParams,
}: {
  searchParams: Promise<{ org?: string }>;
}) {
  await requirePlatformAdmin();
  const { org } = await searchParams;

  const organizations = await rawPrisma.organization.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const settings = org ? await rawPrisma.siteSetting.findUnique({ where: { organizationId: org } }) : null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink-900">Pengaturan Situs</h1>
        <p className="text-sm text-ink-500">
          Ubah nama, tagline, dan teks yang tampil di halaman katalog publik tenant manapun.
        </p>
      </div>

      <div className="mb-6 max-w-sm">
        <TenantSettingsPicker organizations={organizations} currentOrgId={org} />
      </div>

      {!org ? (
        <div className="rounded-2xl border border-dashed border-ink-900/15 bg-white p-10 text-center text-ink-500">
          Pilih tenant di atas untuk mengubah pengaturan situsnya.
        </div>
      ) : (
        <SiteSettingForm
          defaultValues={{
            siteName: settings?.siteName ?? DEFAULT_SETTINGS.siteName,
            tagline: settings?.tagline ?? DEFAULT_SETTINGS.tagline,
            heroDescription: settings?.heroDescription ?? DEFAULT_SETTINGS.heroDescription,
            footerDescription: settings?.footerDescription ?? DEFAULT_SETTINGS.footerDescription,
            contactWhatsapp: settings?.contactWhatsapp ?? DEFAULT_SETTINGS.contactWhatsapp,
            contactEmail: settings?.contactEmail ?? DEFAULT_SETTINGS.contactEmail,
            contactAddress: settings?.contactAddress ?? DEFAULT_SETTINGS.contactAddress,
            homeTheme: settings?.homeTheme ?? DEFAULT_SETTINGS.homeTheme,
          }}
          action={platformUpdateSiteSettingsAction.bind(null, org)}
          theme="platform"
        />
      )}
    </div>
  );
}
