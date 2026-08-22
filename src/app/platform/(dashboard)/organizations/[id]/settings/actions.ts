"use server";

import { requirePlatformAdmin } from "@/lib/platformSession";
import { runAsPlatformAdmin } from "@/lib/organizationOverride";
import { updateSiteSettingsAction, type SiteSettingFormState } from "@/app/admin/(dashboard)/settings/actions";

export async function platformUpdateSiteSettingsAction(
  organizationId: string,
  prevState: SiteSettingFormState,
  formData: FormData
): Promise<SiteSettingFormState> {
  const platformAdmin = await requirePlatformAdmin();
  return runAsPlatformAdmin(
    { organizationId, platformAdminName: platformAdmin.name, platformAdminEmail: platformAdmin.email },
    () => updateSiteSettingsAction(prevState, formData)
  );
}
